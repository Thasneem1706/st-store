import { describe, expect, it } from "vitest";

import { canChangeStatus } from "@/lib/orders/status";

describe("canChangeStatus", () => {
  it("lets an admin move a paid order forward", () => {
    expect(canChangeStatus("paid", "shipped")).toBe(true);
    expect(canChangeStatus("shipped", "delivered")).toBe(true);
  });

  it("never lets an admin mark an order as paid by hand", () => {
    expect(canChangeStatus("pending", "paid")).toBe(false);
    expect(canChangeStatus("cancelled", "paid")).toBe(false);
  });

  it("does not allow going backwards or changing finished orders", () => {
    expect(canChangeStatus("shipped", "paid")).toBe(false);
    expect(canChangeStatus("delivered", "cancelled")).toBe(false);
  });
});
