/**
 * Client-side mirrors of the server digital-file allowlist
 * (src/services/product-file.service.js on the server). The server
 * remains authoritative — signature checks, seller ownership, and
 * the 100 MB cap are all re-enforced there; this only fails fast
 * with a clear message before any bytes are uploaded.
 */
export const MAX_DIGITAL_FILE_SIZE_BYTES = 100 * 1024 * 1024;

export const DIGITAL_FILE_TYPES_BY_EXTENSION = {
  ".zip": "application/zip",
  ".epub": "application/epub+zip",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".txt": "text/plain",
  ".mp4": "video/mp4",
};

export const DIGITAL_FILE_ACCEPT = Object.keys(
  DIGITAL_FILE_TYPES_BY_EXTENSION
).join(",");

export function digitalFileExtension(name) {
  const lower = String(name || "").toLowerCase();
  const dot = lower.lastIndexOf(".");
  return dot > 0 ? lower.slice(dot) : "";
}

/**
 * Validate a browser File against extension/MIME/size rules.
 * Returns an error message, or null when acceptable. The file's
 * actual signature is verified server-side.
 */
export function getDigitalFileError(file) {
  if (!file) return "Please choose a file to upload.";
  if (file.size === 0) return "The selected file is empty.";
  if (file.size > MAX_DIGITAL_FILE_SIZE_BYTES) {
    return "File exceeds the maximum size of 100 MB.";
  }
  const extension = digitalFileExtension(file.name);
  const canonicalMime = DIGITAL_FILE_TYPES_BY_EXTENSION[extension];
  if (!canonicalMime) {
    return "Unsupported file type. Allowed: ZIP, EPUB, PDF, PNG, JPG, GIF, WEBP, TXT, MP4.";
  }
  if (file.type && file.type !== canonicalMime) {
    return "File type does not match its extension.";
  }
  return null;
}
