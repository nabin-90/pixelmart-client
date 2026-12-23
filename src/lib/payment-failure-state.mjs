/**
 * Classifies a buyer order (as returned by GET /api/orders/:id)
 * for the Payment Failed page. The classification trusts ONLY
 * server-verified state: "failed" requires the sanitized
 * `payment.lastPaymentError` the webhook recorded — a pending
 * order without one is merely awaiting payment, never assumed
 * failed. Pure helper so the rules are unit-testable.
 */

/**
 * @returns {"paid" | "failed" | "pending"}
 */
export function classifyOrderPaymentState(order) {
  if (!order || typeof order !== "object") return "pending";
  if (order.status === "paid") return "paid";
  const failure = order.payment?.lastPaymentError;
  if (
    failure &&
    typeof failure === "object" &&
    ((typeof failure.code === "string" && failure.code.trim()) ||
      (typeof failure.message === "string" && failure.message.trim()))
  ) {
    return "failed";
  }
  return "pending";
}
