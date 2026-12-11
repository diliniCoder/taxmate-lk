import { describe, expect, it } from "vitest";
import { formatDate, formatTyping, lkr, parseAmount } from "../src/lib/format";
import { emptyAnswers, toTaxInput } from "../src/lib/answers";
import { en } from "../src/i18n/en";
import { si } from "../src/i18n/si";

describe("amount input", () => {
  it("groups digits while typing and leaves anything else as typed", () => {
    expect(formatTyping("1250000")).toBe("1,250,000");
    expect(formatTyping("12a3.456")).toBe("12a3.456");
    expect(formatTyping("000500")).toBe("500");
  });

  it("parses grouped amounts and rejects nonsense", () => {
    expect(parseAmount("1,250,000.50")).toBe(1250000.5);
    expect(parseAmount("")).toBe(0);
    expect(parseAmount("Rs 2,000")).toBe(2000);
    expect(Number.isNaN(parseAmount("1.2.3"))).toBe(true);
  });

  it("formats rupees", () => {
    expect(lkr(1800000)).toBe("Rs 1,800,000");
  });
});

describe("answers to calculator input", () => {
  it("uses monthly salary x 12 and leaves unticked income out", () => {
    const a = { ...emptyAnswers(), primaryMonthlyMode: true, primaryMonthly: "250,000", primaryApit: "96,000", interest: "50,000" };
    const input = toTaxInput(a)!;
    expect(input.primary).toEqual({ gross: 3000000, apit: 96000 });
    expect(input.interest).toBe(0); // interest was not ticked
    expect(input.interestAit).toBeNull();
  });

  it("returns null while an amount is invalid", () => {
    expect(toTaxInput({ ...emptyAnswers(), primaryGross: "1.2.3" })).toBeNull();
  });
});

describe("translations", () => {
  it("has a Sinhala text for every English key, with the same placeholders", () => {
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(typeof si[key]).toBe("string");
      const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");
      expect(ph(si[key])).toBe(ph(en[key]));
    }
  });
});

describe("dates", () => {
  it("writes Sinhala month names itself instead of relying on the browser", () => {
    expect(formatDate("2026-11-30", "si")).toBe("2026 නොවැම්බර් 30");
    expect(formatDate("2026-11-30", "en")).toBe("30 November 2026");
  });
});
