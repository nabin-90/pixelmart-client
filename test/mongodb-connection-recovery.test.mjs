import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

// Connection-recovery tests for the serverless Mongo lifecycle
// fix (Phase 15K-D.4.3). A fake MongoClient is injected through
// the module's test seam: construction/connect are simulated, no
// network or database is touched. The REAL @vercel/functions
// attachDatabasePool still runs against the fake (duck-typed
// pool: EventEmitter + options.maxIdleTimeMS), so attachment is
// observed directly via the registered listener.

process.env.NODE_ENV = "production";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/pixelmart-recovery-test";
process.env.MONGODB_DB_NAME = "pixelmart-recovery-test";

let scenario = 0;
async function freshModule() {
  scenario += 1;
  return import(`../src/lib/mongodb.js?recovery=${scenario}`);
}

class FakeMongoClient extends EventEmitter {
  static instances = [];
  static failNextConnects = 0;
  static connectDelayMs = 0;

  constructor(uri, options) {
    super();
    this.uri = uri;
    this.options = options;
    this.connected = false;
    this.closed = false;
    FakeMongoClient.instances.push(this);
  }

  db(name) {
    return { databaseName: name, client: this };
  }

  async connect() {
    if (FakeMongoClient.connectDelayMs > 0) {
      await new Promise((r) => setTimeout(r, FakeMongoClient.connectDelayMs));
    }
    if (FakeMongoClient.failNextConnects > 0) {
      FakeMongoClient.failNextConnects -= 1;
      throw new Error("simulated initial connection failure");
    }
    this.connected = true;
    return this;
  }

  async close() {
    this.closed = true;
  }
}

function resetFake() {
  FakeMongoClient.instances = [];
  FakeMongoClient.failNextConnects = 0;
  FakeMongoClient.connectDelayMs = 0;
}

describe("failed first connection recovery", () => {
  it("discards the failed client and connects with a fresh one on the next request", async () => {
    resetFake();
    const mongo = await freshModule();
    mongo.__setMongoClientImplForTests(FakeMongoClient);
    FakeMongoClient.failNextConnects = 1;

    await assert.rejects(() => mongo.ensureMongoConnected(), /simulated initial/);
    assert.equal(FakeMongoClient.instances.length, 1);
    assert.equal(FakeMongoClient.instances[0].closed, true, "failed client closed best-effort");

    const recovered = await mongo.ensureMongoConnected();
    assert.equal(FakeMongoClient.instances.length, 2, "a fresh client was constructed");
    assert.equal(recovered, FakeMongoClient.instances[1]);
    assert.equal(recovered.connected, true);
    assert.equal(mongo.getMongoClient(), recovered, "recovered client is now the cached one");
    assert.equal(recovered.listeners("connectionCheckedIn").length, 1);
  });
});

describe("concurrent first requests", () => {
  it("share one in-flight attempt and construct exactly one client", async () => {
    resetFake();
    FakeMongoClient.connectDelayMs = 40;
    const mongo = await freshModule();
    mongo.__setMongoClientImplForTests(FakeMongoClient);

    const results = await Promise.all([
      mongo.ensureMongoConnected(),
      mongo.ensureMongoConnected(),
      mongo.ensureMongoConnected(),
    ]);
    assert.equal(FakeMongoClient.instances.length, 1);
    assert.ok(results.every((c) => c === results[0]));
  });
});

describe("healthy client reuse", () => {
  it("reuses the same connected client across sequential calls", async () => {
    resetFake();
    const mongo = await freshModule();
    mongo.__setMongoClientImplForTests(FakeMongoClient);

    const first = await mongo.ensureMongoConnected();
    const second = await mongo.ensureMongoConnected();
    assert.equal(first, second);
    assert.equal(FakeMongoClient.instances.length, 1);
    assert.equal(first.listeners("connectionCheckedIn").length, 1, "attachDatabasePool exactly once");
    assert.equal(first.options.maxIdleTimeMS, 5000);
    assert.equal(mongo.getMongoDb().databaseName, "pixelmart-recovery-test");
  });
});

describe("auth and route wiring", () => {
  const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

  it("Better Auth is built lazily against the ensured client identity", () => {
    const authSource = read("../src/lib/auth.js");
    assert.match(authSource, /export async function getAuth\(\)/);
    assert.match(authSource, /await ensureMongoConnected\(\)/);
    assert.match(authSource, /cachedAuthClient === client/);
    assert.ok(!/export const auth\s*=\s*betterAuth\(/.test(authSource), "no import-time auth singleton");
  });

  it("route handler ensures connection, rebuilds handlers per auth instance, and sanitizes failures to 503", () => {
    const routeSource = read("../src/app/api/auth/[...all]/route.js");
    assert.match(routeSource, /runtime\s*=\s*"nodejs"/);
    assert.match(routeSource, /await ensureMongoConnected\(\)/);
    assert.match(routeSource, /cachedAuthInstance !== auth/);
    assert.match(routeSource, /status: 503/);
    assert.ok(!routeSource.includes("mongodb://"), "no connection details in route code");
  });

  it("no production code path closes the shared client", () => {
    for (const rel of ["../src/lib/mongodb.js", "../src/lib/auth.js", "../src/app/api/auth/[...all]/route.js"]) {
      const source = read(rel);
      // The only permitted closes are the best-effort disposals of
      // FAILED clients inside ensureMongoConnected's catch blocks
      // (one per env branch in mongodb.js); nothing else may close.
      const closes = source.match(/client\.close\(true\)/g) || [];
      if (rel.endsWith("mongodb.js")) {
        assert.equal(closes.length, 2, "only failed-connect cleanup (prod + dev branches) closes a client");
      } else {
        assert.equal(closes.length, 0, `${rel} must not close clients`);
      }
    }
  });
});
