const group = new Intl.NumberFormat("en-LK", { maximumFractionDigits: 2 });

/** "Rs 1,800,000" */
export const lkr = (amount: number) => `Rs ${group.format(Math.round(amount * 100) / 100)}`;

export const percent = (rate: number) => `${Math.round(rate * 100)}%`;

/** Parses "1,250,000.50" or "1250000" into a number; empty means 0; invalid gives NaN. */
export function parseAmount(text: string): number {
  const cleaned = text.replace(/[,\s]/g, "").replace(/^rs\.?/i, "");
  if (cleaned === "") return 0;
  // A trailing "." is fine: it is what you have typed just before the cents.
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return Number.NaN;
  return Number(cleaned);
}

/**
 * Formats while typing: adds thousands separators to a plain amount ("1250000.5" -> "1,250,000.5").
 * Anything that is not a plain amount ("-50000", "1e6", "1.2.3", "100.555", "12abc34") is left
 * exactly as typed, so parseAmount rejects it and the field shows the red error. It never quietly
 * turns bad input into a different number.
 */
export function formatTyping(text: string): string {
  const cleaned = text.replace(/[,\s]/g, "").replace(/^rs\.?/i, "");
  if (!/^\d*(\.\d{0,2})?$/.test(cleaned)) return text;
  const [whole = "", decimals] = cleaned.split(".");
  const grouped = whole.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decimals === undefined ? grouped : `${grouped}.${decimals}`;
}

const SI_MONTHS = ["ජනවාරි", "පෙබරවාරි", "මාර්තු", "අප්‍රේල්", "මැයි", "ජූනි", "ජූලි", "අගෝස්තු", "සැප්තැම්බර්", "ඔක්තෝබර්", "නොවැම්බර්", "දෙසැම්බර්"];

/**
 * "30 November 2026", or "2026 නොවැම්බර් 30" in Sinhala. Sinhala month names are written out here
 * because many browsers have no Sinhala date data and would quietly fall back to English.
 */
export function formatDate(iso: string, lang: string): string {
  const d = new Date(iso + "T00:00:00Z");
  if (lang === "si") return `${d.getUTCFullYear()} ${SI_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
