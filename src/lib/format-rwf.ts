export type RwfInput = number | string | { toString(): string } | null | undefined;

export function formatRwf(amount: RwfInput) {
  const raw =
    amount == null
      ? "0"
      : typeof amount === "object"
        ? amount.toString()
        : String(amount);
  const parsed = Number(raw);
  const safe = Number.isFinite(parsed) ? parsed : 0;
  const [whole, fraction] = safe.toFixed(2).split(".");
  const groupedWhole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${groupedWhole}${fraction === "00" ? "" : `.${fraction}`} RWF`;
}
