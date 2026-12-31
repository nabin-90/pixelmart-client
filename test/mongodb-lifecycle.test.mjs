import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, describe, it } from "node:test";

// MongoDB client lifecycle tests (Phase 15M-B.3). Uses the REAL
// mongodb.js + @vercel/functions modules with a dummy (never
// connected) URI: MongoClient construction is lazy, so no network
// or database mutation is involved. Assertions observe instance
// identity, constructor options, and the connectionCheckedIn
// listener that attachDatabasePool registers for Mongo pools.

process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/pixelmart-test";
process.env.MONGODB_DB_NAME = "pixelmart-test";
process.env.NODE_ENV = "production";

const mongo = await import("../src/lib/mongodb.js?prod=1");

function checkedInListeners(client) {
  return client.listeners("connectionCheckedIn").length;
}

after(async () => {
  const client = mongo.getMongoClient();
  await client.close(true).catch(() => {});
  delete globalThis.__pixelMartMongoClient;
});

describe("shared MongoClient lifecycle", () => {
  it("creates the client only once and reuses it across calls", () => {
    const first = mongo.getMongoClient();
    const second = mongo.getMongoClient();
    assert.equal(first, second);
  });

  it("configures maxIdleTimeMS 5000 (Vercel pool lifecycle requirement)", () => {
    const client = mongo.getMongoClient();
    assert.equal(client.options.maxIdleTimeMS, 5000);
  });

  it("attaches the Vercel database pool exactly once", () => {
    const client = mongo.getMongoClient();
    assert.equal(checkedInListeners(client), 1);
    mongo.getMongoClient();
    mongo.getMongoClient();
    assert.equal(checkedInListeners(client), 1);
  });

  it("concurrent callers all receive the same client with one pool attachment", async () => {
    const clients = await Promise.all([
      Promise.resolve().then(() => mongo.getMongoClient()),
      Promise.resolve().then(() => mongo.getMongoClient()),
      mongo.getMongoClient(),
      mongo.getMongoDb() && mongo.getMongoClient(),
    ]);
    const first = clients[0];
    assert.ok(clients.every((c) => c === first));
    assert.equal(checkedInListeners(first), 1);
  });

  it("getMongoDb derives from the same shared client and honors the configured DB name", () => {
    const client = mongo.getMongoClient();
    const db = mongo.getMongoDb();
    assert.equal(db.databaseName, "pixelmart-test");
    assert.equal(mongo.getMongoDb().databaseName, "pixelmart-test");
    assert.equal(mongo.getMongoClient(), client);
  });

  it("Better Auth adapter is wired to the same shared client/database", () => {
    const authSource = readFileSync(new URL("../src/lib/auth.js", import.meta.url), "utf8");
    assert.match(authSource, /mongodbAdapter\(getMongoDb\(\),\s*\{\s*client: getMongoClient\(\)/);
  });

  it("no request-level code path closes the shared client", () => {
    const mongoSource = readFileSync(new URL("../src/lib/mongodb.js", import.meta.url), "utf8");
    // Only the failed-connect cleanup (prod + dev branches in
    // ensureMongoConnected) may close a client — never a healthy
    // shared one. See mongodb-connection-recovery tests.
    assert.equal((mongoSource.match(/client\.close\(true\)/g) || []).length, 2);
    const authSource = readFileSync(new URL("../src/lib/auth.js", import.meta.url), "utf8");
    assert.ok(!authSource.includes(".close("), "auth.js must not close the shared client");
  });
});

describe("local development compatibility", () => {
  it("development branch caches on globalThis and attaches the pool once", async () => {
    const previousEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "development";
    delete globalThis.__pixelMartMongoClient;
    try {
      const devMongo = await import("../src/lib/mongodb.js?dev=1");
      const first = devMongo.getMongoClient();
      const second = devMongo.getMongoClient();
      assert.equal(first, second);
      assert.equal(globalThis.__pixelMartMongoClient, first);
      assert.equal(checkedInListeners(first), 1);
      assert.equal(first.options.maxIdleTimeMS, 5000);
      await first.close(true).catch(() => {});
      delete globalThis.__pixelMartMongoClient;
    } finally {
      process.env.NODE_ENV = previousEnv;
    }
  });
});
