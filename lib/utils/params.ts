export type SearchParams = Record<string, string | string[] | undefined>;

export function first(value: string | string[] | undefined): string | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  const t = v?.trim();
  return t ? t : undefined;
}

export function num(value: string | string[] | undefined): number | undefined {
  const v = first(value);
  if (v === undefined) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export function pageNumber(value: string | string[] | undefined): number {
  const n = Math.floor(num(value) ?? 1);
  return n >= 1 ? Math.min(n, 500) : 1;
}

/** Keeps a value only if it is one of the allowed options (protects queries from junk in the URL). */
export function oneOf<T extends string>(value: string | undefined, allowed: readonly T[]): T | undefined {
  return allowed.includes(value as T) ? (value as T) : undefined;
}
