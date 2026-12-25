import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  computeProgress,
  fileMetaOf,
  isInterruptedProgress,
  isRetryableUploadError,
  planChunks,
  sessionMatchesFile,
  uploadProductFileChunked,
  abortSavedChunkedUpload,
} from "../src/lib/chunked-upload.mjs";

const CHUNK = 1024; // small server chunk size injected by the fake

function makeFile(bytes, { name = "bundle.zip", type = "application/zip", lastModified = 42 } = {}) {
  const blob = new Blob([bytes], { type });
  // File-like: Blob plus name/lastModified (Blob.slice keeps type).
  return Object.assign(blob, { name, lastModified });
}

function fakeStorage() {
  const map = new Map();
  return {
    map,
    get: (pid) => map.get(pid) ?? null,
    set: (pid, v) => map.set(pid, v),
    clear: (pid) => map.delete(pid),
  };
}

function fakeTransport({ chunkSize = CHUNK } = {}) {
  const state = {
    sessions: new Map(),
    chunks: new Map(), // `${session}:${index}` -> Buffer
    calls: { create: 0, get: 0, put: [], complete: 0, abort: [] },
    putHook: null, // async (index, attempt) => void (throw to simulate)
    getHook: null,
  };
  let seq = 0;
  const transport = {
    async createSession(productId, { fileName, mimeType, sizeBytes }) {
      state.calls.create += 1;
      seq += 1;
      const sessionId = `session-${seq}`;
      state.sessions.set(sessionId, {
        sessionId,
        chunkSize,
        totalChunks: Math.ceil(sizeBytes / chunkSize),
        sizeBytes,
        fileName,
        mimeType,
        received: new Set(),
      });
      return { sessionId, chunkSize, totalChunks: Math.ceil(sizeBytes / chunkSize), expiresAt: "2099-01-01T00:00:00Z" };
    },
    async getSession(productId, sessionId) {
      state.calls.get += 1;
      if (state.getHook) await state.getHook();
      const s = state.sessions.get(sessionId);
      if (!s) {
        const err = new Error("Upload session not found");
        err.status = 404;
        throw err;
      }
      return { ...s, receivedIndexes: [...s.received].sort((a, b) => a - b) };
    },
    async putChunk(productId, sessionId, index, blob) {
      state.calls.put.push(index);
      if (state.putHook) await state.putHook(index);
      const buf = Buffer.isBuffer(blob) ? blob : Buffer.from(await blob.arrayBuffer());
      state.chunks.set(`${sessionId}:${index}`, buf);
      state.sessions.get(sessionId)?.received.add(index);
      return { sessionId, index, duplicate: false };
    },
    async complete(productId, sessionId) {
      state.calls.complete += 1;
      const s = state.sessions.get(sessionId);
      const parts = [];
      for (let i = 0; i < s.totalChunks; i += 1) {
        parts.push(state.chunks.get(`${sessionId}:${i}`));
      }
      return { id: productId, assembled: Buffer.concat(parts) };
    },
    async abort(productId, sessionId) {
      state.calls.abort.push(sessionId);
      state.sessions.delete(sessionId);
      for (const key of [...state.chunks.keys()]) {
        if (key.startsWith(`${sessionId}:`)) state.chunks.delete(key);
      }
      return { sessionId, aborted: true };
    },
  };
  return { transport, state };
}

const noSleep = async () => {};
const sized = (n) => Buffer.alloc(n, 7);

describe("planChunks", () => {
  it("slices into full chunks plus a correct final remainder", () => {
    const plan = planChunks(2500, 1024);
    assert.equal(plan.totalChunks, 3);
    assert.deepEqual(plan.chunks.map((c) => c.length), [1024, 1024, 452]);
    assert.deepEqual(plan.chunks.map((c) => [c.start, c.end]), [[0, 1024], [1024, 2048], [2048, 2500]]);
  });

  it("small file is one chunk; exact multiples have no empty tail", () => {
    assert.equal(planChunks(10, 1024).totalChunks, 1);
    assert.equal(planChunks(2048, 1024).totalChunks, 2);
  });

  it("rejects empty and oversized files", () => {
    assert.throws(() => planChunks(0, 1024), /empty/);
    assert.throws(() => planChunks(100 * 1024 * 1024 + 1, 1024), /100 MB/);
  });
});

describe("computeProgress", () => {
  it("never reports 100 before finalization", () => {
    assert.equal(computeProgress(0, 100), 0);
    assert.equal(computeProgress(50, 100), 50);
    assert.equal(computeProgress(100, 100), 99);
    assert.equal(computeProgress(100, 100, true), 100);
  });
});

describe("session metadata matching", () => {
  it("matches only the exact same product/file identity", () => {
    const file = makeFile(sized(10));
    const meta = fileMetaOf(file, "p1");
    const saved = { sessionId: "s1", ...meta };
    assert.equal(sessionMatchesFile(saved, meta), true);
    assert.equal(sessionMatchesFile(saved, { ...meta, sizeBytes: 11 }), false);
    assert.equal(sessionMatchesFile(saved, { ...meta, fileName: "other.zip" }), false);
    assert.equal(sessionMatchesFile(saved, { ...meta, productId: "p2" }), false);
    assert.equal(sessionMatchesFile(saved, { ...meta, lastModified: 43 }), false);
    assert.equal(sessionMatchesFile(null, meta), false);
  });
});

describe("isRetryableUploadError", () => {
  it("retries network/429/5xx but not 4xx or aborts", () => {
    assert.equal(isRetryableUploadError(new Error("net")), true);
    assert.equal(isRetryableUploadError({ status: 429 }), true);
    assert.equal(isRetryableUploadError({ status: 503 }), true);
    assert.equal(isRetryableUploadError({ status: 400 }), false);
    assert.equal(isRetryableUploadError({ status: 401 }), false);
    assert.equal(isRetryableUploadError({ status: 403 }), false);
    assert.equal(isRetryableUploadError({ status: 409 }), false);
    assert.equal(isRetryableUploadError({ status: 410 }), false);
    const aborted = new Error("x");
    aborted.name = "AbortError";
    assert.equal(isRetryableUploadError(aborted), false);
  });
});

describe("uploadProductFileChunked", () => {
  it("uploads sequentially, reports confirmed-bytes progress, completes at 100 only", async () => {
    const { transport, state } = fakeTransport();
    const bytes = sized(2500);
    const file = makeFile(bytes);
    const progresses = [];
    const product = await uploadProductFileChunked({
      productId: "p1",
      file,
      transport,
      storage: fakeStorage(),
      sleep: noSleep,
      onProgress: (p) => progresses.push({ ...p }),
    });
    assert.deepEqual(state.calls.put, [0, 1, 2]);
    assert.equal(product.assembled.equals(bytes), true);
    assert.ok(progresses.length >= 3);
    assert.ok(progresses.slice(0, -1).every((p) => p.percent < 100));
    assert.equal(progresses.at(-1).percent, 100);
    assert.equal(progresses.at(-1).phase, "complete");
    const midway = progresses.find((p) => p.uploadedBytes === 1024);
    assert.equal(midway.percent, Math.floor((1024 / 2500) * 100));
  });

  it("resumes: skips server-confirmed chunks from saved session", async () => {
    const { transport, state } = fakeTransport();
    const bytes = sized(2500);
    const file = makeFile(bytes);
    // Pre-create server session with chunks 0 and 2 already received.
    const created = await transport.createSession("p1", {
      fileName: file.name, mimeType: file.type, sizeBytes: file.size,
    });
    for (const idx of [0, 2]) {
      await transport.putChunk("p1", created.sessionId, idx, bytes.subarray(idx * CHUNK, Math.min((idx + 1) * CHUNK, bytes.length)));
    }
    state.calls.put = [];
    const storage = fakeStorage();
    storage.set("p1", { sessionId: created.sessionId, ...fileMetaOf(file, "p1") });
    const progresses = [];
    await uploadProductFileChunked({
      productId: "p1", file, transport, storage, sleep: noSleep,
      onProgress: (p) => progresses.push({ ...p }),
    });
    assert.deepEqual(state.calls.put, [1]); // only the missing chunk
    assert.equal(state.calls.create, 1); // no fresh session (only the manual pre-create)
    assert.equal(progresses[0].uploadedBytes, 1024 + 452);
  });

  it("retries transient 503 once then succeeds", async () => {
    const { transport, state } = fakeTransport();
    let failed = false;
    state.putHook = async () => {
      if (!failed) {
        failed = true;
        const err = new Error("unavailable");
        err.status = 503;
        throw err;
      }
    };
    const product = await uploadProductFileChunked({
      productId: "p1", file: makeFile(sized(100)), transport, storage: fakeStorage(), sleep: noSleep,
    });
    assert.ok(product.assembled);
    assert.equal(state.calls.put.length, 2);
  });

  it("retry exhaustion preserves sessionId and saved resume metadata", async () => {
    const { transport, state } = fakeTransport();
    state.putHook = async () => {
      const err = new Error("boom");
      err.status = 500;
      throw err;
    };
    const storage = fakeStorage();
    let caught;
    try {
      await uploadProductFileChunked({
        productId: "p1", file: makeFile(sized(100)), transport, storage, sleep: noSleep, maxAttempts: 3,
      });
    } catch (err) {
      caught = err;
    }
    assert.ok(caught);
    assert.equal(state.calls.put.length, 3);
    assert.ok(caught.sessionId);
    assert.equal(storage.get("p1")?.sessionId, caught.sessionId);
  });

  it("409 conflict aborts the session, clears metadata, and is not retried", async () => {
    const { transport, state } = fakeTransport();
    state.putHook = async () => {
      const err = new Error("conflict");
      err.status = 409;
      throw err;
    };
    const storage = fakeStorage();
    await assert.rejects(
      () =>
        uploadProductFileChunked({
          productId: "p1", file: makeFile(sized(100)), transport, storage, sleep: noSleep,
        }),
      (err) => err.status === 409
    );
    assert.equal(state.calls.put.length, 1);
    assert.equal(state.calls.abort.length, 1);
    assert.equal(storage.get("p1"), null);
  });

  it("401 is not retried", async () => {
    const { transport, state } = fakeTransport();
    state.putHook = async () => {
      const err = new Error("unauthorized");
      err.status = 401;
      throw err;
    };
    await assert.rejects(
      () =>
        uploadProductFileChunked({
          productId: "p1", file: makeFile(sized(100)), transport, storage: fakeStorage(), sleep: noSleep,
        }),
      (err) => err.status === 401
    );
    assert.equal(state.calls.put.length, 1);
  });

  it("expired saved session (410) is replaced with a fresh session", async () => {
    const { transport, state } = fakeTransport();
    const file = makeFile(sized(100));
    const storage = fakeStorage();
    storage.set("p1", { sessionId: "gone-session", ...fileMetaOf(file, "p1") });
    state.getHook = async () => {
      const err = new Error("expired");
      err.status = 410;
      throw err;
    };
    const product = await uploadProductFileChunked({
      productId: "p1", file, transport, storage, sleep: noSleep,
    });
    assert.ok(product.assembled);
    assert.equal(state.calls.create, 1);
  });

  it("empty file is rejected before any server call", async () => {
    const { transport, state } = fakeTransport();
    await assert.rejects(
      () =>
        uploadProductFileChunked({
          productId: "p1", file: makeFile(Buffer.alloc(0)), transport, storage: fakeStorage(), sleep: noSleep,
        }),
      /empty/
    );
    assert.equal(state.calls.create, 0);
  });

  it("retry exhaustion mid-upload emits interrupted state preserving confirmed bytes", async () => {
    const { transport, state } = fakeTransport();
    state.putHook = async (index) => {
      if (index === 2) {
        const err = new Error("network down");
        err.status = 0;
        throw err;
      }
    };
    const storage = fakeStorage();
    const progresses = [];
    let caught;
    try {
      await uploadProductFileChunked({
        productId: "p1",
        file: makeFile(sized(2500)),
        transport,
        storage,
        sleep: noSleep,
        onProgress: (p) => progresses.push({ ...p }),
      });
    } catch (err) {
      caught = err;
    }
    assert.ok(caught);
    assert.equal(caught.uploadInterrupted, true);
    const last = progresses.at(-1);
    assert.equal(last.phase, "interrupted");
    assert.equal(isInterruptedProgress(last), true);
    assert.equal(last.uploadedBytes, 2048);
    assert.equal(last.percent, 81);
    assert.ok(storage.get("p1")?.sessionId);
  });

  it("resuming after interruption reuses the session and uploads only missing chunks", async () => {
    const { transport, state } = fakeTransport();
    const file = makeFile(sized(2500));
    const storage = fakeStorage();
    state.putHook = async (index) => {
      if (index === 2) {
        const err = new Error("unavailable");
        err.status = 503;
        throw err;
      }
    };
    await assert.rejects(
      () =>
        uploadProductFileChunked({ productId: "p1", file, transport, storage, sleep: noSleep }),
      (err) => err.uploadInterrupted === true
    );
    const createsAfterFirst = state.calls.create;
    const putsAfterFirst = state.calls.put.length;
    state.putHook = null;
    const progresses = [];
    const product = await uploadProductFileChunked({
      productId: "p1",
      file,
      transport,
      storage,
      sleep: noSleep,
      onProgress: (p) => progresses.push({ ...p }),
    });
    assert.ok(product.assembled);
    assert.equal(state.calls.create, createsAfterFirst); // no new session
    assert.deepEqual(state.calls.put.slice(putsAfterFirst), [2]); // only missing chunk
    assert.equal(progresses[0].uploadedBytes, 2048); // resumes from confirmed bytes
    assert.equal(progresses.at(-1).phase, "complete");
    assert.equal(progresses.at(-1).percent, 100);
    assert.equal(storage.get("p1"), null);
  });

  it("permanent 4xx failures never produce an interrupted (resumable) state", async () => {
    const { transport, state } = fakeTransport();
    state.putHook = async () => {
      const err = new Error("bad request");
      err.status = 400;
      throw err;
    };
    const progresses = [];
    let caught;
    try {
      await uploadProductFileChunked({
        productId: "p1",
        file: makeFile(sized(100)),
        transport,
        storage: fakeStorage(),
        sleep: noSleep,
        onProgress: (p) => progresses.push({ ...p }),
      });
    } catch (err) {
      caught = err;
    }
    assert.ok(caught);
    assert.notEqual(caught.uploadInterrupted, true);
    assert.ok(progresses.every((p) => !isInterruptedProgress(p)));
  });

  it("abortSavedChunkedUpload aborts server-side and clears metadata", async () => {
    const { transport, state } = fakeTransport();
    const storage = fakeStorage();
    storage.set("p1", { sessionId: "s-1", ...fileMetaOf(makeFile(sized(10)), "p1") });
    assert.equal(await abortSavedChunkedUpload("p1", { transport, storage }), true);
    assert.deepEqual(state.calls.abort, ["s-1"]);
    assert.equal(storage.get("p1"), null);
    assert.equal(await abortSavedChunkedUpload("p1", { transport, storage }), false);
  });
});
