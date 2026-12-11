/**
 * QA test data (see docs/QA-TEST-PLAN.md). Expected figures were worked out by hand from the
 * IRD Guide to fill the Return of Income, Y/A 2025/2026 (Annexure 1(a) personal relief
 * Rs 1,800,000; Annexure 7 rates 6/18/24/30/36% on bands of 1m/0.5m/0.5m/0.5m) and the
 * Inland Revenue (Amendment) Act No. 11 of 2026 (no return for APIT-only employees with
 * interest under Rs 5,000).
 */
import { describe, expect, it } from "vitest";
import { calculate, monthlyApit, ruleSet, type TaxInput } from "../src/index.js";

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
const salary = (gross: number, apit = 0, year = "2025/2026") => calculate(base({ year, primary: { gross, apit } }));

describe("QA-01 to QA-09: salary at every band boundary, 2025/2026", () => {
  it.each([
    ["QA-01 no income", 0, 0, 0],
    ["QA-02 exactly the personal relief", 1_800_000, 0, 0],
    ["QA-03 one rupee over the relief", 1_800_001, 1, 0.06],
    ["QA-04 top of the 6% band", 2_800_000, 1_000_000, 60_000],
    ["QA-05 top of the 18% band", 3_300_000, 1_500_000, 150_000],
    ["QA-06 top of the 24% band", 3_800_000, 2_000_000, 270_000],
    ["QA-07 top of the 30% band", 4_300_000, 2_500_000, 420_000],
    ["QA-08 very high salary", 10_000_000, 8_200_000, 2_472_000],
    ["QA-09 cents are kept and rounded", 2_000_000.55, 200_000.55, 12_000.03],
  ])("%s", (_name, gross, taxable, tax) => {
    const r = salary(gross);
    expect(r.taxableIncome).toBeCloseTo(taxable, 2);
    expect(r.incomeTax).toBeCloseTo(tax, 2);
    expect(r.lines.find((l) => l.cage === "809A")!.amount).toBeCloseTo(tax, 2);
  });

  it("QA-02b no taxable income means no return is needed", () => {
    expect(salary(0).filing.decision).toBe("notRequired");
    expect(salary(1_800_000).filing.decision).toBe("notRequired");
  });

  it("QA-04b an employee whose employer deducted the right APIT owes nothing and need not file", () => {
    const r = salary(2_800_000, 60_000);
    expect(r.expectedPrimaryApit).toBe(60_000);
    expect(r.balance).toBe(0);
    expect(r.filing.decision).toBe("notRequired");
    expect(r.warnings).not.toContain("apitMismatch");
  });
});

describe("QA-10 to QA-12: monthly APIT (IRD APIT Table 01, from 1 April 2025)", () => {
  const r = ruleSet("2025/2026");
  it.each([
    ["QA-10 at the monthly relief", 150_000, 0],
    ["QA-11 Rs 250,000 a month", 250_000, 8_000],
    ["QA-12 Rs 1,000,000 a month", 1_000_000, 266_000],
  ])("%s", (_name, monthly, apit) => {
    expect(monthlyApit(monthly, r)).toBeCloseTo(apit, 2);
  });
});

describe("QA-13 to QA-15: the Rs 5,000 interest limit for filing", () => {
  const withInterest = (interest: number) => calculate(base({ primary: { gross: 3_000_000, apit: 96_000 }, interest }));
  it("QA-13 Rs 4,999 of interest: no return needed", () => {
    expect(withInterest(4_999).filing.decision).toBe("notRequired");
  });
  it("QA-14 exactly Rs 5,000 of interest: must file (the limit is 'less than' Rs 5,000)", () => {
    const r = withInterest(5_000);
    expect(r.filing.decision).toBe("required");
    expect(r.taxableIncome).toBe(1_205_000);
    expect(r.incomeTax).toBe(96_900);
    expect(r.aitCredit).toBe(500);
    expect(r.balance).toBe(400);
  });
  it("QA-15 AIT actually deducted is used when given, with a warning if it isn't 10%", () => {
    const r = calculate(base({ primary: { gross: 3_000_000, apit: 96_000 }, interest: 100_000, interestAit: 5_000 }));
    expect(r.aitCredit).toBe(5_000);
    expect(r.warnings).toContain("aitNotStandard");
  });
});

describe("QA-16 to QA-18: other years", () => {
  it("QA-16 2026/2027 uses the same rates and relief as 2025/2026", () => {
    expect(salary(4_300_000, 0, "2026/2027").incomeTax).toBe(420_000);
  });
  it.each([
    [1_950_000, 0],
    [2_800_000, 51_000],
    [3_400_000, 123_000],
    [4_000_000, 231_000],
    [4_600_000, 375_000],
    [5_200_000, 555_000],
  ])("QA-17 2027/2028 proposal: salary %d gives tax %d", (gross, tax) => {
    const r = salary(gross, 0, "2027/2028");
    expect(r.incomeTax).toBe(tax);
    expect(r.warnings).toContain("proposalYear");
  });
  it("QA-18 a senior citizen pays the same tax (the guide has no extra relief for interest)", () => {
    const young = calculate(base({ primary: { gross: 3_000_000, apit: 0 }, interest: 300_000 }));
    const senior = calculate(base({ seniorCitizen: true, primary: { gross: 3_000_000, apit: 0 }, interest: 300_000 }));
    expect(senior.incomeTax).toBe(young.incomeTax);
  });
});

describe("QA-19 to QA-21: filing sheet", () => {
  it("QA-19 balance payable goes in cage 190 and credits in cage 180", () => {
    const r = salary(3_000_000, 90_000);
    expect(r.lines.find((l) => l.cage === "180")!.amount).toBe(90_000);
    expect(r.lines.find((l) => l.cage === "190")!.amount).toBe(6_000);
  });
  it("QA-20 a refund goes in cage 200, never as a negative number", () => {
    const r = salary(3_000_000, 120_000);
    expect(r.lines.find((l) => l.cage === "200")!.amount).toBe(24_000);
    expect(r.lines.every((l) => l.amount >= 0)).toBe(true);
  });
  it("QA-21 solar relief shows in cage 100 and forces the standard return", () => {
    const r = calculate(base({ primary: { gross: 3_000_000, apit: 0 }, solarExpense: 400_000 }));
    expect(r.lines.find((l) => l.cage === "100")!.amount).toBe(400_000);
    expect(r.returnType).toBe("standard");
    expect(r.incomeTax).toBe(48_000);
  });
});
