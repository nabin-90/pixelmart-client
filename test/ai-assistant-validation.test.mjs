import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  ASSISTANT_MESSAGE_MAX_LENGTH,
  validateAssistantMessage,
} from "../src/lib/ai-assistant-validation.mjs";

describe("validateAssistantMessage", () => {
  it("accepts a natural-language request and trims it", () => {
    assert.deepEqual(
      validateAssistantMessage("  I need a modern dashboard UI kit  "),
      { error: null, message: "I need a modern dashboard UI kit" }
    );
  });

  it("rejects empty and whitespace-only input", () => {
    assert.match(validateAssistantMessage("").error, /describe/);
    assert.match(validateAssistantMessage("   ").error, /describe/);
    assert.match(validateAssistantMessage(undefined).error, /describe/);
    assert.match(validateAssistantMessage(null).error, /describe/);
  });

  it("rejects over-length input and accepts the boundary", () => {
    const tooLong = "x".repeat(ASSISTANT_MESSAGE_MAX_LENGTH + 1);
    assert.match(validateAssistantMessage(tooLong).error, /500/);
    const atMax = "x".repeat(ASSISTANT_MESSAGE_MAX_LENGTH);
    assert.equal(validateAssistantMessage(atMax).error, null);
  });
});
