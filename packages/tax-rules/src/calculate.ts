import { ruleSet, type Band, type RuleSet } from "./rules.js";

export interface EmploymentInput {
  /** Gross taxable remuneration for the year (from the employer's APIT certificate / T-10). */
  gross: number;
  /** APIT the employer deducted during the year. */
  apit: number;
}

export interface TaxInput {
  year: string;
  resident: boolean;
  seniorCitizen: boolean;
  primary: EmploymentInput | null;
  secondary: EmploymentInput | null;
  /** Gross interest from banks and finance companies (before AIT). */
  interest: number;
  /** AIT actually deducted from interest; null = assume the standard rate was deducted. */
  interestAit: number | null;
  /** Amount spent (or loan repaid) on grid-connected solar panels this year; 0 if none. */
  solarExpense: number;
  /** Other kinds of income TaxMate does not handle. */
  other: {
    rent: boolean;
    business: boolean;
    dividends: boolean;
    foreign: boolean;
    terminalBenefits: boolean;
    capitalGains: boolean;
  };
}

export type OutOfScopeReason = "nonResident" | keyof TaxInput["other"];
export type FilingDecision = "required" | "notRequired" | "recommended";
export type ReturnType = "simplified" | "standard";

/** One line of the return, by cage / schedule number in the IRD guide. */
export interface ReturnLine {
  cage: string;
  schedule: string;
  key: string;
  amount: number;
}

export interface BandResult {
  from: number;
  to: number;
  rate: number;
  taxed: number;
  tax: number;
}

export interface TaxResult {
  rules: RuleSet;
  inScope: boolean;
  outOfScope: OutOfScopeReason[];
  returnType: ReturnType;
  filing: { decision: FilingDecision; reasons: string[] };
  employmentIncome: number;
  interestIncome: number;
  assessableIncome: number;
  personalRelief: number;
  solarRelief: number;
  taxableIncome: number;
  bands: BandResult[];
  incomeTax: number;
  apitCredit: number;
  aitCredit: number;
  totalCredits: number;
  /** Positive: still to pay. Negative: refund that can be claimed. */
  balance: number;
  lines: ReturnLine[];
  warnings: string[];
  /** APIT the employer should have deducted on a steady monthly salary, for comparison. */
  expectedPrimaryApit: number | null;
}

const money = (x: number) => Math.round(x * 100) / 100;
const clean = (x: number, field: string) => {
  if (!Number.isFinite(x) || x < 0) throw new RangeError(`${field} must be zero or a positive number`);
  return x;
};

/** Tax on `taxable` rupees using progressive bands. */
export function progressiveTax(taxable: number, bands: Band[]): { tax: number; bands: BandResult[] } {
  const out: BandResult[] = [];
  let left = Math.max(0, taxable);
  let from = 0;
  let tax = 0;
  for (const band of bands) {
    const taxed = Math.min(left, band.width);
    const bandTax = money(taxed * band.rate);
    out.push({ from, to: band.width === Infinity ? Infinity : from + band.width, rate: band.rate, taxed, tax: bandTax });
    tax += bandTax;
    left -= taxed;
    from += band.width;
    if (left <= 0) break;
  }
  return { tax: money(tax), bands: out };
}

/**
 * Monthly APIT on primary employment (IRD APIT Table 01 method): the monthly relief is
 * free and the rest of the salary is taxed with the annual bands divided by 12.
 */
export function monthlyApit(monthlySalary: number, rules: RuleSet): number {
  const taxable = Math.max(0, monthlySalary - rules.apitMonthlyRelief);
  const monthlyBands = rules.bands.map((b) => ({ width: b.width / 12, rate: b.rate }));
  return progressiveTax(taxable, monthlyBands).tax;
}

export function calculate(input: TaxInput): TaxResult {
  const rules = ruleSet(input.year);
  const primary = input.primary ? { gross: clean(input.primary.gross, "Primary salary"), apit: clean(input.primary.apit, "Primary APIT") } : null;
  const secondary = input.secondary ? { gross: clean(input.secondary.gross, "Secondary salary"), apit: clean(input.secondary.apit, "Secondary APIT") } : null;
  const interest = clean(input.interest, "Interest");
  const solar = clean(input.solarExpense, "Solar expense");
  const interestAit = input.interestAit === null ? money(interest * rules.interestAitRate) : clean(input.interestAit, "AIT on interest");

  const outOfScope: OutOfScopeReason[] = [];
  if (!input.resident) outOfScope.push("nonResident");
  for (const [k, v] of Object.entries(input.other)) if (v) outOfScope.push(k as OutOfScopeReason);

  const employmentIncome = money((primary?.gross ?? 0) + (secondary?.gross ?? 0));
  const assessableIncome = money(employmentIncome + interest);
  const personalRelief = Math.min(rules.personalRelief, assessableIncome);
  // Qualifying payments cannot make taxable income negative.
  const solarRelief = Math.min(solar, rules.solarReliefCap, Math.max(0, assessableIncome - personalRelief));
  const taxableIncome = money(Math.max(0, assessableIncome - personalRelief - solarRelief));
  const { tax: incomeTax, bands } = progressiveTax(taxableIncome, rules.bands);

  const apitCredit = money((primary?.apit ?? 0) + (secondary?.apit ?? 0));
  const aitCredit = interestAit;
  const totalCredits = money(apitCredit + aitCredit);
  const balance = money(incomeTax - totalCredits);

  const returnType: ReturnType = outOfScope.length === 0 && solarRelief === 0 ? "simplified" : "standard";

  // Who must file (TaxMate's reading of the rules; see README for sources).
  const reasons: string[] = [];
  let decision: FilingDecision;
  // The exemption is for one employer whose APIT settles the tax. With a second job the APIT
  // deducted by each employer usually does not add up to the tax on the combined salary.
  const apitOnlyEmployee = !!primary && !secondary && (primary.apit > 0 || primary.gross <= rules.personalRelief);
  if (outOfScope.length) {
    decision = "required";
    reasons.push("otherIncome");
  } else if (taxableIncome === 0) {
    if (aitCredit > 0) {
      decision = "recommended";
      reasons.push("noTaxableIncomeRefund");
    } else {
      decision = "notRequired";
      reasons.push("noTaxableIncome");
    }
  } else if (apitOnlyEmployee && interest < rules.interestFilingThreshold && solarRelief === 0) {
    decision = "notRequired";
    reasons.push("apitOnlySmallInterest");
  } else {
    decision = "required";
    reasons.push("taxableIncome");
  }
  if (decision !== "required" && balance < 0) reasons.push("refundAvailable");

  const warnings: string[] = [];
  let expectedPrimaryApit: number | null = null;
  if (primary && primary.gross > 0) {
    expectedPrimaryApit = money(12 * monthlyApit(primary.gross / 12, rules));
    if (Math.abs(expectedPrimaryApit - primary.apit) > Math.max(1000, 0.1 * expectedPrimaryApit)) warnings.push("apitMismatch");
  }
  if (interest > 0 && input.interestAit !== null && Math.abs(interestAit - interest * rules.interestAitRate) > 1) warnings.push("aitNotStandard");
  if (taxableIncome === 0 && interest > 0) warnings.push("selfDeclarationTip");
  if (solar > rules.solarReliefCap) warnings.push("solarCapped");
  if (rules.status === "proposal") warnings.push("proposalYear");

  const lines: ReturnLine[] = [
    ...(primary || secondary ? [{ cage: "10", schedule: "Schedule 1 (Cage 111)", key: "employment", amount: employmentIncome }] : []),
    ...(interest > 0 ? [{ cage: "30", schedule: "Schedule 3 (Cage 315)", key: "investment", amount: interest }] : []),
    { cage: "50", schedule: "Return, Part A", key: "assessable", amount: assessableIncome },
    { cage: "90", schedule: "Return, Part B", key: "reliefs", amount: personalRelief },
    ...(solarRelief > 0 ? [{ cage: "100", schedule: "Schedule 5C (Cage 510)", key: "qualifyingPayments", amount: solarRelief }] : []),
    { cage: "120", schedule: "Return, Part B", key: "taxable", amount: taxableIncome },
    { cage: "809A", schedule: "Schedule 8", key: "progressiveTax", amount: incomeTax },
    ...(primary ? [{ cage: "903", schedule: "Schedule 9", key: "apitPrimary", amount: primary.apit }] : []),
    ...(secondary ? [{ cage: "904", schedule: "Schedule 9", key: "apitSecondary", amount: secondary.apit }] : []),
    ...(aitCredit > 0 ? [{ cage: "908", schedule: "Schedule 9 (from Schedule 7A, Cage 710)", key: "aitCredit", amount: aitCredit }] : []),
    { cage: "180", schedule: "Return, Part C", key: "credits", amount: totalCredits },
    balance >= 0
      ? { cage: "190", schedule: "Return, Part C", key: "balancePayable", amount: balance }
      : { cage: "200", schedule: "Return, Part C", key: "refund", amount: -balance },
  ];

  return {
    rules,
    inScope: outOfScope.length === 0,
    outOfScope,
    returnType,
    filing: { decision, reasons },
    employmentIncome,
    interestIncome: interest,
    assessableIncome,
    personalRelief,
    solarRelief,
    taxableIncome,
    bands,
    incomeTax,
    apitCredit,
    aitCredit,
    totalCredits,
    balance,
    lines,
    warnings,
    expectedPrimaryApit,
  };
}
