import { authClient } from "./auth-client";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * Retrieve a short-lived JWT for the Express API from Better Auth.
 * The token lives only in memory for the duration of one request —
 * it is never written to localStorage/sessionStorage or cookies by
 * this client, and the Better Auth session cookie is never sent to
 * Express directly.
 */
export async function getAuthToken() {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    throw new ApiError(
      error?.status ?? 401,
      "Your session has expired. Please log in again."
    );
  }
  return data.token;
}

async function request(
  path,
  { method = "GET", body, auth = false, signal, meta = false } = {}
) {
  const headers = {};
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;
  const isRawBlob = typeof Blob !== "undefined" && body instanceof Blob;
  if (body !== undefined && isRawBlob) {
    headers["Content-Type"] = "application/octet-stream";
  } else if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }
  if (auth) {
    headers.Authorization = `Bearer ${await getAuthToken()}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body:
        body !== undefined
          ? isFormData || isRawBlob
            ? body
            : JSON.stringify(body)
          : undefined,
      signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new ApiError(
      0,
      "Could not reach the server. Please check your connection and try again."
    );
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const fallback =
      res.status === 401
        ? "Your session has expired. Please log in again."
        : res.status === 503
          ? "The service is temporarily unavailable. Please try again later."
          : "Something went wrong. Please try again.";
    throw new ApiError(res.status, payload?.message || fallback);
  }

  // Backend success envelope: { success, message, data }.
  const data = payload && "data" in payload ? payload.data : payload;
  // Metadata-aware callers (paginated lists) also receive the
  // envelope's sibling pagination object when present.
  return meta ? { data, pagination: payload?.pagination ?? null } : data;
}

export function apiGet(path, options = {}) {
  return request(path, { ...options, method: "GET" });
}

/**
 * Like apiGet, but resolves to { data, pagination } so paginated
 * endpoints (products, admin users) can drive pager controls from
 * the server's sibling pagination metadata. Existing apiGet
 * consumers are unaffected.
 */
export function apiGetWithPagination(path, options = {}) {
  return request(path, { ...options, method: "GET", meta: true });
}

export function apiPost(path, body, options = {}) {
  return request(path, { ...options, method: "POST", body });
}

export function apiPatch(path, body, options = {}) {
  return request(path, { ...options, method: "PATCH", body });
}

export function apiDelete(path, options = {}) {
  return request(path, { ...options, method: "DELETE" });
}

/**
 * Multipart upload (browser sets the boundary content type). Used
 * for the seller digital-file endpoint.
 */
export function apiUpload(path, formData, options = {}) {
  return request(path, { ...options, method: "POST", body: formData });
}

/**
 * Raw binary chunk PUT (application/octet-stream) for chunked
 * digital-file uploads. Same Bearer-token handling as every other
 * authenticated request; the JWT is never persisted by this client.
 */
export function apiPutChunk(path, blob, options = {}) {
  return request(path, { ...options, method: "PUT", body: blob });
}

/**
 * Authenticated binary download (paid-order files). Sends the JWT
 * from getAuthToken() — never an unauthenticated link — and returns
 * the blob plus the server-provided Content-Disposition filename.
 */
export async function apiDownload(path) {
  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Authorization: `Bearer ${await getAuthToken()}` },
    });
  } catch {
    throw new ApiError(
      0,
      "Could not reach the server. Please check your connection and try again."
    );
  }

  if (!res.ok) {
    let payload = null;
    try {
      payload = await res.json();
    } catch {
      payload = null;
    }
    const fallback =
      res.status === 401
        ? "Your session has expired. Please log in again."
        : res.status === 503
          ? "The service is temporarily unavailable. Please try again later."
          : "Something went wrong. Please try again.";
    throw new ApiError(res.status, payload?.message || fallback);
  }

  const blob = await res.blob();
  const disposition = res.headers.get("content-disposition") || "";
  const match = disposition.match(/filename="([^"]+)"/);
  return { blob, filename: match ? match[1] : "download" };
}
