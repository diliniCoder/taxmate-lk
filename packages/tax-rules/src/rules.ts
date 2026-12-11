/**
 * Versioned tax rules for resident individuals in Sri Lanka.
 *
 * Every figure here comes from a public source listed in `sources`. Rules change every
 * year, so each year of assessment is a separate, dated rule set, and a rule set that
 * is only a budget proposal is marked as such.
 */

export type RuleStatus = "law" | "proposal";

export interface Band {
  /** Width of the band in rupees (Infinity for the last band). */
  width: number;
  rate: number;
}

export interface Source {
  title: string;
  url: string;
}

export interface RuleSet {
  /** Year of assessment, e.g. "2025/2026" (1 April to 31 March). */
  year: string;
  status: RuleStatus;
  startDate: string;
  endDate: string;
  /** Last date to file the return. */
  filingDeadline: string;
  /** True when the deadline is expected from earlier years rather than published. */
  deadlineExpected: boolean;
  personalRelief: number;
  bands: Band[];
  /** Advance income tax withheld from interest paid to resident individuals. */
  interestAitRate: number;
  /** Maximum relief for grid-connected solar panels (qualifying payment, Schedule 5C). */
  solarReliefCap: number;
  /** Interest below this amount does not, on its own, make an APIT-only employee file a return. */
  interestFilingThreshold: number;
  /** Monthly relief used by employers for APIT on primary employment. */
  apitMonthlyRelief: number;
  sources: Source[];
}

const IRD_GUIDE_2526: Source = {
  title: "IRD: Guide to fill the Return of Income, Y/A 2025/2026 (Asmt_IIT_004)",
  url: "https://www.ird.gov.lk/en/Downloads/IT_Individuals_Doc/Asmt_IIT_004_2025_2026_E.pdf",
};
const AMENDMENT_2026: Source = {
  title: "Inland Revenue (Amendment) Act No. 11 of 2026 (summary by KPMG Sri Lanka, June 2026)",
  url: "https://assets.kpmg.com/content/dam/kpmgsites/lk/pdf/kpmg-tax-news/2026/june/The_Inland_Revenue_Amending_Act_June_2026.pdf",
};
const BUDGET_2027: Source = {
  title: "Budget 2027 proposals (LankaBusinessOnline, 12 Nov 2026)",
  url: "https://www.lankabusinessonline.com/2026/11/12/budget-2027-sri-lanka-raises-tax-free-threshold-to-rs-1-95-mn-widens-income-tax-brackets/",
};

const BANDS_2025: Band[] = [
  { width: 1_000_000, rate: 0.06 },
  { width: 500_000, rate: 0.18 },
  { width: 500_000, rate: 0.24 },
  { width: 500_000, rate: 0.3 },
  { width: Infinity, rate: 0.36 },
];

export const RULE_SETS: RuleSet[] = [
  {
    year: "2025/2026",
    status: "law",
    startDate: "2025-04-01",
    endDate: "2026-03-31",
    filingDeadline: "2026-11-30",
    deadlineExpected: false,
    personalRelief: 1_800_000,
    bands: BANDS_2025,
    interestAitRate: 0.1,
    solarReliefCap: 600_000,
    interestFilingThreshold: 5_000,
    apitMonthlyRelief: 150_000,
    sources: [IRD_GUIDE_2526, AMENDMENT_2026],
  },
  {
    // Rates and relief unchanged for 2026/2027 (the Budget 2027 changes start on 1 April 2027).
    year: "2026/2027",
    status: "law",
    startDate: "2026-04-01",
    endDate: "2027-03-31",
    filingDeadline: "2027-11-30",
    deadlineExpected: true,
    personalRelief: 1_800_000,
    bands: BANDS_2025,
    interestAitRate: 0.1,
    solarReliefCap: 600_000,
    interestFilingThreshold: 5_000,
    apitMonthlyRelief: 150_000,
    sources: [IRD_GUIDE_2526, AMENDMENT_2026, BUDGET_2027],
  },
  {
    year: "2027/2028",
    status: "proposal",
    startDate: "2027-04-01",
    endDate: "2028-03-31",
    filingDeadline: "2028-11-30",
    deadlineExpected: true,
    personalRelief: 1_950_000,
    bands: [
      { width: 850_000, rate: 0.06 },
      { width: 600_000, rate: 0.12 },
      { width: 600_000, rate: 0.18 },
      { width: 600_000, rate: 0.24 },
      { width: 600_000, rate: 0.3 },
      { width: Infinity, rate: 0.36 },
    ],
    interestAitRate: 0.1,
    solarReliefCap: 600_000,
    interestFilingThreshold: 5_000,
    apitMonthlyRelief: 162_500,
    sources: [BUDGET_2027],
  },
];

export function ruleSet(year: string): RuleSet {
  const rules = RULE_SETS.find((r) => r.year === year);
  if (!rules) throw new RangeError(`No rules for year of assessment ${year}`);
  return rules;
}
