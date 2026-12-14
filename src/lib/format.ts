/** Indian digit grouping: 1234567 → '12,34,567'. */
export function groupINR(n: number): string {
  const neg = n < 0;
  const [int, dec] = Math.abs(n).toFixed(Number.isInteger(n) ? 0 : 2).split('.');
  let out = int;
  if (int.length > 3) {
    const last3 = int.slice(-3);
    const rest = int.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    out = `${rest},${last3}`;
  }
  return `${neg ? '-' : ''}${out}${dec ? `.${dec}` : ''}`;
}

export function formatINR(n: number | null | undefined): string {
  if (n === null || n === undefined) return '₹—';
  return `₹${groupINR(Math.round(n * 100) / 100)}`;
}

export function formatKg(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  return n.toFixed(1);
}

/** Parse money input. '' → null. Invalid → undefined. */
export function parseMoney(s: string): number | null | undefined {
  const t = s.trim().replace(/,/g, '');
  if (t === '') return null;
  if (!/^\d+(\.\d{0,2})?$/.test(t)) return undefined;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export const WEIGHT_MIN = 30;
export const WEIGHT_MAX = 200;

/** Parse weight input (kg, 30–200, rounded to 1 decimal). '' → null. Invalid → undefined. */
export function parseWeight(s: string): number | null | undefined {
  const t = s.trim().replace(',', '.');
  if (t === '') return null;
  if (!/^\d+(\.\d*)?$/.test(t)) return undefined;
  const n = Math.round(Number(t) * 10) / 10;
  return n >= WEIGHT_MIN && n <= WEIGHT_MAX ? n : undefined;
}

export const NOTE_MAX = 200;
