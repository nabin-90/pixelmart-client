import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getSafeAuthErrorMessage } from "../src/lib/auth-error-message.mjs";

describe("getSafeAuthErrorMessage (login)", () => {
  it("shows the invalid-credentials message for a real credential failure (401)", () => {
    assert.equal(
      getSafeAuthErrorMessage(
        { status: 401, message: "Invalid email or password" },
        { invalidCredentials: true }
      ),
      "Invalid email or password. Please try again."
    );
  });

  it("maps 5xx server failures to the generic message, never invalid-credentials", () => {
    assert.equal(
      getSafeAuthErrorMessage(
        { status: 500, message: "" },
        { invalidCredentials: true }
      ),
      "Something went wrong. Please try again."
    );
    assert.equal(
      getSafeAuthErrorMessage(
        { status: 503, message: "Service unavailable" },
        { invalidCredentials: true }
      ),
      "Something went wrong. Please try again."
    );
  });

  it("maps empty-message and network errors to the generic message", () => {
    assert.equal(
      getSafeAuthErrorMessage({ status: 401, message: "" }, { invalidCredentials: true }),
      "Something went wrong. Please try again."
    );
    assert.equal(
      getSafeAuthErrorMessage(new Error("Failed to fetch"), { invalidCredentials: true }),
      "Something went wrong. Please try again."
    );
    assert.equal(
      getSafeAuthErrorMessage(null, { invalidCredentials: true }),
      "Something went wrong. Please try again."
    );
  });
});

describe("getSafeAuthErrorMessage (register)", () => {
  it("preserves concrete server messages for credential/validation classes", () => {
    assert.equal(
      getSafeAuthErrorMessage({ status: 422, message: "User already exists" }),
      "User already exists"
    );
    assert.equal(
      getSafeAuthErrorMessage({ status: 400, message: "" }),
      "Something went wrong. Please try again."
    );
  });

  it("collapses 5xx and empty messages to the generic text", () => {
    assert.equal(
      getSafeAuthErrorMessage({ status: 500, message: "" }),
      "Something went wrong. Please try again."
    );
    assert.equal(
      getSafeAuthErrorMessage({ status: 500, message: "Topology is closed" }),
      "Something went wrong. Please try again."
    );
  });
});
