const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** 125000 -> ₹1,25,000 */
export const formatINR = (amount: number) =>
  `${amount < 0 ? "-" : ""}₹${inr.format(Math.abs(amount))}`;

export const formatNumber = (value: number) => inr.format(value);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-20" -> "20 Dec 2026", without time zone shifts */
export function formatDate(isoDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return "";
  return `${Number(match[3])} ${MONTHS[Number(match[2]) - 1]} ${match[1]}`;
}

/** Local calendar date as yyyy-mm-dd */
export function toISODate(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const formatTimestamp = (iso: string) => formatDate(toISODate(new Date(iso)));
