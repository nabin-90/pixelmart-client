import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  countPhoneDigits,
  getPhoneValidationErrorCode,
} from "../src/lib/phone-validation.mjs";

// Focused test for the phone rules shared by ProfileForm (client)
// and the Better Auth phone transform (server, src/lib/auth.js).
describe("phone validation (shared client/server rules)", () => {
  it("accepts a normal formatted number", () => {
    assert.equal(getPhoneValidationErrorCode("+1 (555) 010-2030"), null);
    assert.equal(getPhoneValidationErrorCode("5550102"), null);
  });

  it("rejects strings with fewer than 7 actual digits", () => {
    // Length/characters pass, digit count fails.
    assert.equal(getPhoneValidationErrorCode("+( ) - ."), "digits");
    assert.equal(getPhoneValidationErrorCode("+1 (55) 01"), "digits");
    assert.equal(getPhoneValidationErrorCode("-------"), "digits");
  });

  it("rejects too-short and too-long values by length", () => {
    assert.equal(getPhoneValidationErrorCode("123456"), "length");
    assert.equal(getPhoneValidationErrorCode("1".repeat(21)), "length");
  });

  it("rejects disallowed characters", () => {
    assert.equal(getPhoneValidationErrorCode("555-CALL-NOW"), "characters");
    assert.equal(getPhoneValidationErrorCode("555#0102"), "characters");
  });

  it("counts only digits", () => {
    assert.equal(countPhoneDigits("+1 (555) 010-2030"), 11);
    assert.equal(countPhoneDigits("+( ) - ."), 0);
    assert.equal(countPhoneDigits(""), 0);
    assert.equal(countPhoneDigits(null), 0);
  });
});
