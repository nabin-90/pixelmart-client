import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  MAX_DIGITAL_FILE_SIZE_BYTES,
  getDigitalFileError,
} from "../src/lib/digital-file-validation.mjs";

const file = (name, type, size = 1024) => ({ name, type, size });

describe("digital file selection validation (client mirror of server allowlist)", () => {
  it("accepts allowed types", () => {
    assert.equal(getDigitalFileError(file("kit.zip", "application/zip")), null);
    assert.equal(getDigitalFileError(file("book.epub", "application/epub+zip")), null);
    assert.equal(getDigitalFileError(file("doc.pdf", "application/pdf")), null);
    assert.equal(getDigitalFileError(file("photo.JPG", "image/jpeg")), null);
    assert.equal(getDigitalFileError(file("notes.txt", "text/plain")), null);
    assert.equal(getDigitalFileError(file("clip.mp4", "video/mp4")), null);
  });

  it("rejects missing and empty files", () => {
    assert.match(getDigitalFileError(null), /choose a file/i);
    assert.match(getDigitalFileError(file("kit.zip", "application/zip", 0)), /empty/i);
  });

  it("rejects unsupported extensions", () => {
    assert.match(
      getDigitalFileError(file("evil.exe", "application/octet-stream")),
      /unsupported/i
    );
    assert.match(getDigitalFileError(file("noext", "")), /unsupported/i);
  });

  it("rejects MIME/extension mismatches", () => {
    assert.match(
      getDigitalFileError(file("kit.zip", "text/plain")),
      /does not match/i
    );
    assert.match(
      getDigitalFileError(file("doc.pdf", "application/zip")),
      /does not match/i
    );
  });

  it("accepts browser-reported ZIP MIME aliases (Windows Chrome)", () => {
    assert.equal(
      getDigitalFileError(file("kit.zip", "application/x-zip-compressed")),
      null
    );
    assert.equal(
      getDigitalFileError(file("kit.zip", "application/octet-stream")),
      null
    );
    assert.equal(getDigitalFileError(file("kit.zip", "")), null);
    assert.equal(
      getDigitalFileError(file("kit.ZIP", "application/zip")),
      null
    );
  });

  it("accepts generic octet-stream for other allowlisted extensions", () => {
    assert.equal(
      getDigitalFileError(file("clip.mp4", "application/octet-stream")),
      null
    );
    assert.equal(
      getDigitalFileError(file("book.epub", "application/octet-stream")),
      null
    );
  });

  it("normalizes MIME case and parameters before comparing", () => {
    assert.equal(
      getDigitalFileError(file("kit.zip", " Application/ZIP ")),
      null
    );
    assert.equal(
      getDigitalFileError(file("kit.zip", "application/x-zip-compressed; charset=binary")),
      null
    );
  });

  it("rejects files over the 100 MB cap", () => {
    assert.equal(MAX_DIGITAL_FILE_SIZE_BYTES, 100 * 1024 * 1024);
    assert.match(
      getDigitalFileError(
        file("big.zip", "application/zip", MAX_DIGITAL_FILE_SIZE_BYTES + 1)
      ),
      /100 MB/
    );
    assert.equal(
      getDigitalFileError(
        file("big.zip", "application/zip", MAX_DIGITAL_FILE_SIZE_BYTES)
      ),
      null
    );
  });
});
