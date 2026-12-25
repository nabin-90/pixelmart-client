import { MongoClient } from "mongodb";
import { attachDatabasePool } from "@vercel/functions";

/**
 * Server-only MongoDB connection helper.
 * Never import this module from client components: the connection string
 * must only ever exist on the server.
 *
 * The MongoClient is created lazily (constructing it does not open a
 * connection) and reused:
 * - in development it is cached on `globalThis` so hot reloads do not
 *   leak a new client/connection pool on every reload;
 * - in production a single module-level instance is reused.
 *
 * `attachDatabasePool` (Vercel's supported pool lifecycle hook) is
 * registered exactly once, immediately after creating the shared
 * client: on Vercel it holds the function instance until idle
 * connections (maxIdleTimeMS) are released, instead of the runtime
 * freezing instances around a live pool; outside Vercel it is a
 * safe no-op. The client is never closed by request code.
 */

function createMongoClient(uri) {
  const client = new MongoClient(uri, {
    maxIdleTimeMS: 5000,
    minPoolSize: 0,
  });
  attachDatabasePool(client);
  return client;
}

const globalForMongo = globalThis;

let cachedClient;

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
