import { MongoClient } from "mongodb";
import { attachDatabasePool } from "@vercel/functions";

/**
 * Server-only MongoDB connection helper.
 * Never import this module from client components: the connection string
 * must only ever exist on the server.
 *
 * The MongoClient is created lazily and reused:
 * - in development it is cached on `globalThis` so hot reloads do not
 *   leak a new client/connection pool on every reload;
 * - in production a single module-level instance is reused.
 *
 * `attachDatabasePool` (Vercel's supported pool lifecycle hook) is
 * registered exactly once, immediately after creating each client:
 * on Vercel it holds the function instance until idle connections
 * (maxIdleTimeMS) are released, instead of the runtime freezing
 * instances around a live pool; outside Vercel it is a safe no-op.
 *
 * `ensureMongoConnected()` is the resilient entry point: it awaits
 * the driver's `connect()` behind one shared in-flight promise per
 * client attempt and caches the client **only after** connect
 * succeeds. A failed initial connect discards that client
 * (best-effort close of the failed instance only) and clears the
 * promise, so the next request constructs a fresh client instead
 * of reusing a poisoned one. This matters on Vercel, where the
 * app is imported without `server.js` ever calling connect —
 * imports alone must not capture an unconnected/dead client.
 */

let MongoClientImpl = MongoClient;

/**
 * Test seam (unit tests only): swap the client constructor so
 * connection success/failure can be simulated deterministically
 * without a network. Production code never calls this.
 */
export function __setMongoClientImplForTests(impl) {
  MongoClientImpl = impl;
}

function createMongoClient(uri) {
  const client = new MongoClientImpl(uri, {
    maxIdleTimeMS: 5000,
    minPoolSize: 0,
  });
  attachDatabasePool(client);
  return client;
}

const globalForMongo = globalThis;

let cachedClient;
let connectPromise = null;

function getMongoUri() {
  if (typeof window !== "undefined") {
    throw new Error("MongoDB is only available on the server");
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set");
  }
  return uri;
}

export function getMongoClient() {
  if (process.env.NODE_ENV === "production") {
    if (!cachedClient) {
      cachedClient = createMongoClient(getMongoUri());
    }
    return cachedClient;
  }

  if (!globalForMongo.__pixelMartMongoClient) {
    globalForMongo.__pixelMartMongoClient = createMongoClient(getMongoUri());
  }
  return globalForMongo.__pixelMartMongoClient;
}

export function getMongoDb() {
  const client = getMongoClient();
  const dbName = process.env.MONGODB_DB_NAME?.trim();
  return client.db(dbName || undefined);
}

/**
 * Return the shared client once it is actually connected,
 * creating + attaching + connecting it on first use. Concurrent
 * callers share one in-flight attempt. On connect failure the
 * failed client is discarded (never cached) and the original
 * error is preserved for the caller; the next call retries with
 * a fresh client. Identity checks ensure a stale failed attempt
 * can never clear a newer attempt's promise.
 */
export async function ensureMongoConnected() {
  if (process.env.NODE_ENV === "production") {
    if (cachedClient) return cachedClient;
    if (!connectPromise) {
      const client = createMongoClient(getMongoUri());
      const attempt = (async () => {
        try {
          await client.connect();
          if (connectPromise === attempt) {
            cachedClient = client;
          }
          return client;
        } catch (err) {
          if (connectPromise === attempt) {
            connectPromise = null;
          }
          await client.close(true).catch(() => {});
          throw err;
        }
      })();
      connectPromise = attempt;
    }
    return connectPromise;
  }

  const globalForMongo = globalThis;
  if (globalForMongo.__pixelMartMongoClient) {
    return globalForMongo.__pixelMartMongoClient;
  }
  if (!globalForMongo.__pixelMartMongoConnectPromise) {
    const client = createMongoClient(getMongoUri());
    const attempt = (async () => {
      try {
        await client.connect();
        if (globalForMongo.__pixelMartMongoConnectPromise === attempt) {
          globalForMongo.__pixelMartMongoClient = client;
        }
        return client;
      } catch (err) {
        if (globalForMongo.__pixelMartMongoConnectPromise === attempt) {
          globalForMongo.__pixelMartMongoConnectPromise = null;
        }
        await client.close(true).catch(() => {});
        throw err;
      }
    })();
    globalForMongo.__pixelMartMongoConnectPromise = attempt;
  }
  return globalForMongo.__pixelMartMongoConnectPromise;
}
