import { apiDelete, apiGet, apiPost, apiPutChunk } from "./api-client";
import {
  abortSavedChunkedUpload,
  uploadProductFileChunked,
} from "./chunked-upload.mjs";

/**
 * Browser binding for the chunked-upload core: builds the server
 * transport from the existing authenticated API client (JWT is
 * fetched per request by api-client and never persisted here) and
 * a sessionStorage-backed resume store. sessionStorage survives
 * reloads in the same tab — enough for interruption recovery —
 * but not new tabs/devices; the server session is authoritative
 * either way (status is re-queried before resuming, and expired
 * (410) sessions are recreated).
 */

function sessionStorageAdapter() {
  const key = (productId) => `pixelmart-chunked-upload:${productId}`;
  return {
    get(productId) {
      try {
        const raw = window.sessionStorage.getItem(key(productId));
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },
    set(productId, value) {
      try {
        window.sessionStorage.setItem(key(productId), JSON.stringify(value));
      } catch {
        // Storage unavailable (private mode/quota): upload still
        // works, just without resume memory.
      }
    },
    clear(productId) {
      try {
        window.sessionStorage.removeItem(key(productId));
      } catch {
        // Ignore.
      }
    },
  };
}

export function createChunkedUploadTransport() {
  return {
    createSession(productId, payload) {
      return apiPost(`/seller/products/${productId}/file-uploads`, payload, {
        auth: true,
      });
    },
    getSession(productId, sessionId) {
      return apiGet(`/seller/products/${productId}/file-uploads/${sessionId}`, {
        auth: true,
      });
    },
    putChunk(productId, sessionId, index, blob, signal) {
      return apiPutChunk(
        `/seller/products/${productId}/file-uploads/${sessionId}/chunks/${index}`,
        blob,
        { auth: true, signal }
      );
    },
    complete(productId, sessionId) {
      return apiPost(
        `/seller/products/${productId}/file-uploads/${sessionId}/complete`,
        {},
        { auth: true }
      );
    },
    abort(productId, sessionId) {
      return apiDelete(
        `/seller/products/${productId}/file-uploads/${sessionId}`,
        { auth: true }
      );
    },
  };
}

export function uploadProductFile(productId, file, options = {}) {
  return uploadProductFileChunked({
    productId,
    file,
    transport: options.transport ?? createChunkedUploadTransport(),
    storage: options.storage ?? sessionStorageAdapter(),
    onProgress: options.onProgress,
    signal: options.signal,
    sleep: options.sleep,
    maxAttempts: options.maxAttempts,
    retryBaseDelayMs: options.retryBaseDelayMs,
  });
}

/** Abort the saved session for a product (server + local metadata). */
export function abortSavedProductUpload(productId) {
  return abortSavedChunkedUpload(productId, {
    transport: createChunkedUploadTransport(),
    storage: sessionStorageAdapter(),
  });
}
