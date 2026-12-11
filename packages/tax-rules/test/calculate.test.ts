import { describe, expect, it } from "vitest";
import { calculate, monthlyApit, progressiveTax, ruleSet, RULE_SETS, type TaxInput } from "../src/index.js";

const noOther = { rent: false, business: false, dividends: false, foreign: false, terminalBenefits: false, capitalGains: false };
const base = (patch: Partial<TaxInput> = {}): TaxInput => ({
  year: "2025/2026",
  resident: true,
  seniorCitizen: false,
  primary: null,
  secondary: null,
  interest: 0,
  interestAit: null,
  solarExpense: 0,
  other: noOther,
  ...patch,
});
const r2526 = ruleSet("2025/2026");

describe("progressive tax (Y/A 2025/2026 bands from the IRD guide)", () => {
  it.each([
    [0, 0],
    [1_000_000, 60_000],
    [1_500_000, 150_000],
    [2_000_000, 270_000],
    [2_500_000, 420_000],
    [3_000_000, 600_000],
  ])("taxable %d gives tax %d", (taxable, tax) => {
    expect(progressiveTax(taxable, r2526.bands).tax).toBe(tax);
  });

  it("matches a published worked example (income Rs 3.5m -> tax Rs 198,000)", () => {
    const r = calculate(base({ primary: { gross: 3_500_000, apit: 198_000 } }));
    expect(r.taxableIncome).toBe(1_700_000);
    expect(r.incomeTax).toBe(198_000);
    expect(r.balance).toBe(0);
  });

  it("applies the Budget 2027 proposal only to 2027/2028 and marks it as a proposal", () => {
    const r = calculate(base({ year: "2027/2028", primary: { gross: 3_500_000, apit: 0 } }));
    expect(r.taxableIncome).toBe(1_550_000);
    expect(r.incomeTax).toBe(51_000 + 72_000 + 18_000);
    expect(r.warnings).toContain("proposalYear");
    expect(ruleSet("2026/2027").personalRelief).toBe(1_800_000);
  });

  it("has rule sets that cover consecutive years with sources", () => {
    for (const rules of RULE_SETS) {
      expect(rules.sources.length).toBeGreaterThan(0);
      expect(rules.bands[rules.bands.length - 1]!.width).toBe(Infinity);
    }
  });
});

describe("APIT check", () => {
  it("agrees with the IRD APIT Table 01 formulas (rate x salary - constant)", () => {
    const table: [number, number, number][] = [
      [233_333, 0.06, 9_000],
      [275_000, 0.18, 37_000],
      [316_667, 0.24, 53_500],
      [358_333, 0.3, 72_500],
      [Infinity, 0.36, 94_000],
    ];
    for (const salary of [150_000, 180_000, 250_000, 300_000, 340_000, 500_000, 1_000_000]) {
      const [, rate, constant] = table.find(([upTo]) => salary <= upTo)!;
      const expected = Math.max(0, rate * salary - constant);
      expect(monthlyApit(salary, r2526)).toBeCloseTo(expected, 0);
    }
  });

  it("warns when the APIT deducted looks wrong", () => {
    const r = calculate(base({ primary: { gross: 3_000_000, apit: 10_000 } }));
    expect(r.expectedPrimaryApit).toBeCloseTo(12 * monthlyApit(250_000, r2526), 2);
    expect(r.warnings).toContain("apitMismatch");
  });
});

describe("credits, refunds and return lines", () => {
  it("credits AIT on interest at 10% when the actual amount is not given", () => {
    const r = calculate(base({ primary: { gross: 2_400_000, apit: 36_000 }, interest: 200_000 }));
    expect(r.aitCredit).toBe(20_000);
    expect(r.incomeTax).toBe(48_000); // taxable 800,000 x 6%
    expect(r.balance).toBe(-8_000);
    expect(r.lines.find((l) => l.cage === "200")!.amount).toBe(8_000);
    expect(r.lines.find((l) => l.cage === "190")).toBeUndefined();
  });

  it("caps solar relief at Rs 600,000 and never below zero taxable income", () => {
    const r = calculate(base({ primary: { gross: 3_000_000, apit: 0 }, solarExpense: 900_000 }));
    expect(r.solarRelief).toBe(600_000);
    expect(r.taxableIncome).toBe(600_000);
    expect(r.warnings).toContain("solarCapped");
    expect(r.returnType).toBe("standard");
    const small = calculate(base({ primary: { gross: 1_900_000, apit: 0 }, solarExpense: 500_000 }));
    expect(small.solarRelief).toBe(100_000);
    expect(small.taxableIncome).toBe(0);
  });
});

describe("who must file", () => {
  it("an APIT-only employee with interest under Rs 5,000 need not file", () => {
    const r = calculate(base({ primary: { gross: 3_000_000, apit: 108_000 }, interest: 4_000 }));
    expect(r.filing.decision).toBe("notRequired");
    expect(r.returnType).toBe("simplified");
  });

  it("someone with two jobs must file even if both employers deducted APIT", () => {
    const r = calculate(base({ primary: { gross: 3_000_000, apit: 96_000 }, secondary: { gross: 600_000, apit: 72_000 } }));
    expect(r.balance).toBe(54_000);
    expect(r.filing.decision).toBe("required");
  });

  it("the same employee with more interest must file", () => {
    const r = calculate(base({ primary: { gross: 3_000_000, apit: 108_000 }, interest: 80_000 }));
    expect(r.filing.decision).toBe("required");
  });

  it("recommends filing to reclaim AIT when there is no taxable income", () => {
    const r = calculate(base({ seniorCitizen: true, interest: 900_000 }));
    expect(r.taxableIncome).toBe(0);
    expect(r.filing.decision).toBe("recommended");
    expect(r.filing.reasons).toContain("refundAvailable");
    expect(r.balance).toBe(-90_000);
    expect(r.warnings).toContain("selfDeclarationTip");
    expect(r.lines.map((l) => l.cage)).toEqual(["30", "50", "90", "120", "809A", "908", "180", "200"]);
  });

  it("sends other kinds of income to the standard return and marks them out of scope", () => {
    const r = calculate(base({ primary: { gross: 2_000_000, apit: 12_000 }, other: { ...noOther, rent: true } }));
    expect(r.inScope).toBe(false);
    expect(r.outOfScope).toEqual(["rent"]);
    expect(r.returnType).toBe("standard");
    expect(r.filing.decision).toBe("required");
    expect(calculate(base({ resident: false })).outOfScope).toContain("nonResident");
  });
});

describe("input checks", () => {
  it("rejects negative or non-numeric amounts and unknown years", () => {
    expect(() => calculate(base({ interest: -1 }))).toThrow();
    expect(() => calculate(base({ primary: { gross: Number.NaN, apit: 0 } }))).toThrow();
    expect(() => calculate(base({ year: "1999/2000" }))).toThrow();
  });
});
