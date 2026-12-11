/** QA-22 to QA-25: turning what people type into calculator input (see docs/QA-TEST-PLAN.md). */
import { describe, expect, it } from "vitest";
import { emptyAnswers, toTaxInput } from "../src/lib/answers";
import { formatTyping, parseAmount } from "../src/lib/format";

describe("answers to input", () => {
  it("QA-22 monthly salary is multiplied by 12", () => {
    const input = toTaxInput({ ...emptyAnswers(), primaryMonthlyMode: true, primaryMonthly: "250,000", primaryApit: "96,000" });
    expect(input?.primary).toEqual({ gross: 3_000_000, apit: 96_000 });
  });

  it("QA-23 income kinds that were unticked are ignored, even if a number was typed earlier", () => {
    const input = toTaxInput({ ...emptyAnswers(), primaryGross: "3,000,000", interest: "50,000", hasInterest: false });
    expect(input?.interest).toBe(0);
    expect(input?.interestAit).toBeNull();
  });

  it("QA-24 any invalid amount blocks the calculation", () => {
    expect(toTaxInput({ ...emptyAnswers(), primaryGross: "." })).toBeNull();
    expect(toTaxInput({ ...emptyAnswers(), hasSolar: true, solar: "1.234" })).toBeNull();
  });

  it("QA-25 typing is tidied as you go", () => {
    expect(formatTyping("1234567")).toBe("1,234,567");
    expect(formatTyping("Rs 2,50,000")).toBe("250,000");
    expect(formatTyping("007")).toBe("7");
    expect(parseAmount("")).toBe(0);
  });

  it("QA-26 a trailing decimal point while typing is not an error", () => {
    expect(parseAmount("1,500.")).toBe(1500);
    expect(formatTyping("1500.")).toBe("1,500.");
    expect(formatTyping("1500.5")).toBe("1,500.5");
  });

  // QA-27 to QA-32: bad amounts from the laptop QA run. Each must stay exactly as typed (never
  // quietly become another number), count as invalid, and block the calculation.
  it.each([
    ["QA-27", "-50000"],
    ["QA-28", "1e6"],
    ["QA-29", "1.2.3"],
    ["QA-30", "100.555"],
    ["QA-31", "12abc34"],
    ["QA-32", "abc"],
  ])("%s %s is shown as typed and rejected", (_id, typed) => {
    expect(formatTyping(typed)).toBe(typed);
    expect(Number.isNaN(parseAmount(typed))).toBe(true);
    expect(toTaxInput({ ...emptyAnswers(), primaryGross: typed })).toBeNull();
  });
});
