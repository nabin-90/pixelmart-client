/**
 * Chunked digital-file upload orchestration (pure core).
 *
 * Transport (server calls) is injected so this module stays
 * testable without a browser/network; the browser wrapper in
 * `chunked-upload-client.js` binds it to the authenticated API
 * client. Raw 3MiB binary chunks (never Base64/FormData) keep
 * every request under Vercel's ~4.5MB incoming-body limit while
 * preserving the server's 100MB GridFS limit.
 *
 * Resume state is minimal non-secret metadata only
 * ({sessionId, productId, fileName, mimeType, sizeBytes,
 * lastModified}) — never tokens or credentials — persisted by the
 * caller's storage adapter (sessionStorage in the browser).
 */

export const DEFAULT_CHUNK_SIZE_BYTES = 3 * 1024 * 1024;
export const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024;
export const DEFAULT_MAX_ATTEMPTS = 3;
export const DEFAULT_RETRY_BASE_DELAY_MS = 400;

function codedError(message, props = {}) {
  const err = new Error(message);
  Object.assign(err, props);
  return err;
}

/**
 * Split plan for a file: chunk count and [start, end) ranges.
 * The final chunk holds the remainder (which may be chunk-size
 * aligned). Throws on empty/oversized input.
 */
export function planChunks(sizeBytes, chunkSize = DEFAULT_CHUNK_SIZE_BYTES) {
  if (!Number.isInteger(sizeBytes) || sizeBytes < 1) {
    throw codedError("File is empty");
  }
  if (sizeBytes > MAX_FILE_SIZE_BYTES) {
    throw codedError("File exceeds the maximum size of 100 MB");
  }
  if (!Number.isInteger(chunkSize) || chunkSize < 1) {
    throw codedError("Invalid chunk size");
  }
  const totalChunks = Math.ceil(sizeBytes / chunkSize);
  const chunks = Array.from({ length: totalChunks }, (_, index) => {
    const start = index * chunkSize;
    const end = Math.min(start + chunkSize, sizeBytes);
    return { index, start, end, length: end - start };
  });
  return { chunkSize, totalChunks, chunks };
}

/**
 * Progress percent from server-confirmed uploaded bytes. Never
 * reports 100 until finalization has succeeded (finalized=true),
 * so the UI cannot claim completion prematurely.
 */
export function computeProgress(uploadedBytes, totalBytes, finalized = false) {
  if (finalized) return 100;
  if (!totalBytes || totalBytes <= 0) return 0;
  const pct = Math.floor((uploadedBytes / totalBytes) * 100);
  return Math.min(99, Math.max(0, pct));
}

/** Transient failures worth retrying: network errors, 429, 5xx. */
export function isRetryableUploadError(err) {
  if (!err || err.name === "AbortError") return false;
  const status = err.status ?? err.statusCode;
  if (status === undefined || status === null || status === 0) return true;
  if (status === 429) return true;
  if (status >= 500) return true;
  return false;
}

export function fileMetaOf(file, productId) {
  return {
    productId: String(productId),
    fileName: file?.name ?? "",
    mimeType: file?.type ?? "",
    sizeBytes: file?.size ?? 0,
    lastModified: file?.lastModified ?? null,
  };
}

/** A saved session may resume only for the exact same file+product. */
export function sessionMatchesFile(saved, meta) {
  if (!saved || !meta) return false;
  return (
    saved.productId === meta.productId &&
    saved.fileName === meta.fileName &&
    saved.mimeType === meta.mimeType &&
    saved.sizeBytes === meta.sizeBytes &&
    saved.lastModified === meta.lastModified
  );
}

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function withRetry(fn, { attempts, baseDelayMs, sleep }) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (!isRetryableUploadError(err) || attempt === attempts) throw err;
      await sleep(baseDelayMs * 2 ** (attempt - 1) + Math.random() * 100);
    }
  }
  throw lastError;
}

function assertNotAborted(signal) {
  if (signal?.aborted) {
    const err = new Error("Upload aborted");
    err.name = "AbortError";
    throw err;
  }
}

/**
 * Upload `file` to `productId` in resumable chunks.
 *
 * transport: {
 *   createSession(productId, {fileName, mimeType, sizeBytes}),
 *   getSession(productId, sessionId),
 *   putChunk(productId, sessionId, index, blob, signal),
 *   complete(productId, sessionId),
 *   abort(productId, sessionId),
 * }
 * storage: optional { get(productId), set(productId, value), clear(productId) }
 * onProgress: ({uploadedBytes, totalBytes, percent, phase, sessionId}) => void
 * Resolves with the finalized (serialized) product from the server.
 */
export async function uploadProductFileChunked({
  productId,
  file,
  transport,
  storage = null,
  onProgress = () => {},
  signal = undefined,
  sleep = defaultSleep,
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  retryBaseDelayMs = DEFAULT_RETRY_BASE_DELAY_MS,
}) {
  if (!transport) throw codedError("Upload transport is required");
  if (!file || typeof file.slice !== "function") {
    throw codedError("Please choose a digital file to upload.");
  }
  const meta = fileMetaOf(file, productId);
  // Fail fast on empty/oversized before any server call (plan uses
  // the default chunk size only for validation here; the server's
  // session response is authoritative for the actual plan).
  planChunks(meta.sizeBytes);

  const retry = { attempts: maxAttempts, baseDelayMs: retryBaseDelayMs, sleep };
  let sessionId = null;
  let session = null;
  let received = new Set();

  const createFreshSession = async () => {
    const created = await withRetry(
      () =>
        transport.createSession(productId, {
          fileName: meta.fileName,
          mimeType: meta.mimeType,
          sizeBytes: meta.sizeBytes,
        }),
      retry
    );
    session = created;
    sessionId = created.sessionId;
    received = new Set();
    storage?.set(productId, { sessionId, ...meta });
    return created;
  };

  // Resume path: a matching saved session whose server state still
  // exists. 410 (expired) / 404 (gone) -> start fresh. Any other
  // failure with a retryable status is retried by withRetry; a
  // non-retryable failure also falls back to a fresh session only
  // when the saved session provably cannot be used (404/410).
  const saved = storage?.get(productId);
  if (saved && sessionMatchesFile(saved, meta) && saved.sessionId) {
    try {
      const status = await withRetry(
        () => transport.getSession(productId, saved.sessionId),
        retry
      );
      sessionId = saved.sessionId;
      session = status;
      received = new Set(
        Array.isArray(status.receivedIndexes) ? status.receivedIndexes : []
      );
    } catch (err) {
      const status = err?.status ?? err?.statusCode;
      if (status === 410 || status === 404) {
        storage?.clear(productId);
      } else {
        throw err;
      }
    }
  }
  if (!sessionId) {
    await createFreshSession();
  }

  const chunkSize = session.chunkSize || DEFAULT_CHUNK_SIZE_BYTES;
  const plan = planChunks(meta.sizeBytes, chunkSize);
  let uploadedBytes = plan.chunks.reduce(
    (sum, c) => (received.has(c.index) ? sum + c.length : sum),
    0
  );
  const emit = (phase) =>
    onProgress({
      uploadedBytes,
      totalBytes: meta.sizeBytes,
      percent: computeProgress(uploadedBytes, meta.sizeBytes, phase === "complete"),
      phase,
      sessionId,
    });
  emit("uploading");

  let sessionDead = false;
  try {
    for (const chunk of plan.chunks) {
      assertNotAborted(signal);
      if (received.has(chunk.index)) continue;
      const blob = file.slice(chunk.start, chunk.end);
      try {
        await withRetry(
          () => transport.putChunk(productId, sessionId, chunk.index, blob, signal),
          retry
        );
      } catch (err) {
        const status = err?.status ?? err?.statusCode;
        if (status === 409) {
          // Conflicting chunk: server state disagrees with this
          // file — never silently skip. Abort the session so no
          // mixed-content file can ever be assembled, then fail.
          sessionDead = true;
          storage?.clear(productId);
          await transport.abort(productId, sessionId).catch(() => {});
          throw codedError(
            "Upload conflict: the server already has different data for this file. The upload was aborted — please start again.",
            { status: 409, sessionId }
          );
        }
        throw err;
      }
      received.add(chunk.index);
      uploadedBytes += chunk.length;
      storage?.set(productId, { sessionId, ...meta });
      emit("uploading");
      assertNotAborted(signal);
    }

    assertNotAborted(signal);
    emit("finalizing");
    const product = await withRetry(
      () => transport.complete(productId, sessionId),
      retry
    );
    storage?.clear(productId);
    uploadedBytes = meta.sizeBytes;
    emit("complete");
    return product;
  } catch (err) {
    if (err?.name !== "AbortError" && sessionId) {
      err.sessionId = sessionId;
      // Recoverable exhaustion (network/429/5xx after bounded
      // retries): surface an explicit interrupted state preserving
      // server-confirmed progress so the UI can offer Resume.
      // Permanent errors (4xx/409/410) never get this state.
      if (!sessionDead && isRetryableUploadError(err)) {
        err.uploadInterrupted = true;
        err.uploadedBytes = uploadedBytes;
        emit("interrupted");
      }
      // Keep saved session metadata so a retry resumes instead of
      // restarting — unless the session was deliberately aborted
      // (conflict path), in which case it must stay cleared.
      if (!sessionDead && !storage?.get(productId)) {
        storage?.set(productId, { sessionId, ...meta });
      }
    }
    throw err;
  }
}

/** True when progress represents a resumable interrupted upload. */
export function isInterruptedProgress(progress) {
  return progress?.phase === "interrupted";
}

/**
 * Abort the saved session for a product (server + local metadata).
 * Safe no-op when nothing is saved.
 */
export async function abortSavedChunkedUpload(productId, { transport, storage }) {
  const saved = storage?.get(productId);
  if (!saved?.sessionId) return false;
  try {
    await transport.abort(productId, saved.sessionId);
  } finally {
    storage?.clear(productId);
  }
  return true;
}
