const group = new Intl.NumberFormat("en-LK", { maximumFractionDigits: 2 });

/** "Rs 1,800,000" */
export const lkr = (amount: number) => `Rs ${group.format(Math.round(amount * 100) / 100)}`;

export const percent = (rate: number) => `${Math.round(rate * 100)}%`;

/** Parses "1,250,000.50" or "1250000" into a number; empty means 0; invalid gives NaN. */
export function parseAmount(text: string): number {
  const cleaned = text.replace(/[,\s]/g, "").replace(/^rs\.?/i, "");
  if (cleaned === "") return 0;
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return Number.NaN;
  return Number(cleaned);
}

/** Formats while typing: keeps digits and one decimal point, adds thousands separators. */
export function formatTyping(text: string): string {
  const cleaned = text.replace(/[^\d.]/g, "");
  const [whole = "", ...rest] = cleaned.split(".");
  const decimals = rest.length ? "." + rest.join("").slice(0, 2) : "";
  const grouped = whole.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return grouped + decimals;
}

export const formatDate = (iso: string, lang: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString(lang === "si" ? "si-LK" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
