import { describe, expect, it } from "vitest";

import { formatAED } from "@/lib/money";

// Intl puts a non-breaking space after "AED", so normalise spaces first
const clean = (value: string) => value.replace(/\s/g, " ");

describe("formatAED", () => {
  it("turns fils into a readable AED price", () => {
    expect(clean(formatAED(34900))).toBe("AED 349.00");
  });

  it("keeps the fils part", () => {
    expect(clean(formatAED(1999))).toBe("AED 19.99");
  });

  it("adds thousands separators", () => {
    expect(clean(formatAED(123456789))).toBe("AED 1,234,567.89");
  });
});
