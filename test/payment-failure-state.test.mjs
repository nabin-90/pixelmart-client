import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { classifyOrderPaymentState } from "../src/lib/payment-failure-state.mjs";

describe("classifyOrderPaymentState", () => {
  it("paid orders stay paid even with a historical error recorded", () => {
    assert.equal(
      classifyOrderPaymentState({
        status: "paid",
        payment: { lastPaymentError: { code: "card_declined", message: "x" } },
      }),
      "paid"
    );
  });

  it("pending order with a recorded sanitized failure is failed", () => {
    assert.equal(
      classifyOrderPaymentState({
        status: "pending_payment",
        payment: {
          lastPaymentError: { code: "card_declined", message: "Your card was declined." },
        },
      }),
      "failed"
    );
  });

  it("pending order without any recorded failure is just pending", () => {
    assert.equal(
      classifyOrderPaymentState({ status: "pending_payment", payment: {} }),
      "pending"
    );
    assert.equal(
      classifyOrderPaymentState({ status: "pending_payment" }),
      "pending"
    );
  });

  it("malformed inputs never classify as failed", () => {
    assert.equal(classifyOrderPaymentState(null), "pending");
    assert.equal(classifyOrderPaymentState(undefined), "pending");
    assert.equal(
      classifyOrderPaymentState({
        status: "pending_payment",
        payment: { lastPaymentError: { code: "  ", message: "" } },
      }),
      "pending"
    );
    assert.equal(
      classifyOrderPaymentState({
        status: "pending_payment",
        payment: { lastPaymentError: "card_declined" },
      }),
      "pending"
    );
  });
});
