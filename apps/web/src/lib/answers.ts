import type { TaxInput } from "@taxmate/tax-rules";
import { parseAmount } from "./format";

export const OTHER_KEYS = ["rent", "business", "dividends", "foreign", "terminalBenefits", "capitalGains"] as const;
export type OtherKey = (typeof OTHER_KEYS)[number];

/** Everything the user has typed, kept as text so inputs behave naturally. */
export interface Answers {
  year: string;
  resident: boolean;
  senior: boolean;
  hasPrimary: boolean;
  hasSecondary: boolean;
  hasInterest: boolean;
  hasSolar: boolean;
  other: Record<OtherKey, boolean>;
  primaryMonthlyMode: boolean;
  primaryMonthly: string;
  primaryGross: string;
  primaryApit: string;
  secondaryGross: string;
  secondaryApit: string;
  interest: string;
  aitKnown: boolean;
  ait: string;
  solar: string;
}

export const emptyAnswers = (): Answers => ({
  year: "2025/2026",
  resident: true,
  senior: false,
  hasPrimary: true,
  hasSecondary: false,
  hasInterest: false,
  hasSolar: false,
  other: { rent: false, business: false, dividends: false, foreign: false, terminalBenefits: false, capitalGains: false },
  primaryMonthlyMode: false,
  primaryMonthly: "",
  primaryGross: "",
  primaryApit: "",
  secondaryGross: "",
  secondaryApit: "",
  interest: "",
  aitKnown: false,
  ait: "",
  solar: "",
});

export const primaryAnnual = (a: Answers) => (a.primaryMonthlyMode ? parseAmount(a.primaryMonthly) * 12 : parseAmount(a.primaryGross));

/** Converts the answers into calculator input; returns null while any amount is invalid. */
export function toTaxInput(a: Answers): TaxInput | null {
  const n = (s: string) => parseAmount(s);
  const input: TaxInput = {
    year: a.year,
    resident: a.resident,
    seniorCitizen: a.senior,
    primary: a.hasPrimary ? { gross: primaryAnnual(a), apit: n(a.primaryApit) } : null,
    secondary: a.hasSecondary ? { gross: n(a.secondaryGross), apit: n(a.secondaryApit) } : null,
    interest: a.hasInterest ? n(a.interest) : 0,
    interestAit: a.hasInterest && a.aitKnown ? n(a.ait) : null,
    solarExpense: a.hasSolar ? n(a.solar) : 0,
    other: { ...a.other },
  };
  const amounts = [input.primary?.gross, input.primary?.apit, input.secondary?.gross, input.secondary?.apit, input.interest, input.interestAit, input.solarExpense];
  return amounts.some((x) => typeof x === "number" && Number.isNaN(x)) ? null : input;
}
