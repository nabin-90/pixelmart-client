import { getAuth } from "@/lib/auth";
import { ensureMongoConnected } from "@/lib/mongodb";
import { toNextJsHandler } from "better-auth/next-js";

export const runtime = "nodejs";

let cachedHandlers = null;
let cachedAuthInstance = null;

async function getHandlers() {
  await ensureMongoConnected();
  const auth = await getAuth();
  if (cachedAuthInstance !== auth) {
    cachedHandlers = toNextJsHandler(auth);
    cachedAuthInstance = auth;
  }
  return cachedHandlers;
}

async function handleAuthRequest(req) {
  try {
    const handlers = await getHandlers();
    return req.method === "POST" ? handlers.POST(req) : handlers.GET(req);
  } catch {
    // Sanitized: never expose connection details or driver errors.
    console.error("Database connection failed");
    return Response.json({ message: "Service unavailable" }, { status: 503 });
  }
}

export const GET = handleAuthRequest;
export const POST = handleAuthRequest;
