import { describe, expect, it } from "vitest";
import { formatNairaFromKobo } from "../../app/lib/money";

describe("formatNairaFromKobo", () => {
  it("formats integer kobo accurately without floating-point drift", () => {
    expect(formatNairaFromKobo(0)).toBe("₦0.00");
    expect(formatNairaFromKobo(250050)).toBe("₦2,500.50");
    expect(formatNairaFromKobo(-10500)).toBe("-₦105.00");
  });
});
