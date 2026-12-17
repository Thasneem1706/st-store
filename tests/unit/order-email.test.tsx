import { render } from "@react-email/render";
import { describe, expect, it } from "vitest";

import { OrderConfirmationEmail } from "@/emails/order-confirmation";

describe("OrderConfirmationEmail", () => {
  it("shows the order number, items, total and address", async () => {
    const html = await render(<OrderConfirmationEmail {...OrderConfirmationEmail.PreviewProps} />);

    expect(html).toContain("A1B2C3D4");
    expect(html).toContain("Ridge Chelsea Boot");
    expect(html).toContain("AED 649.00");
    expect(html).toContain("Al Wasl Road");
    expect(html).toContain("Demo store: payments are in test mode");
  });
});
