import type { ZodError } from "zod";

export type ActionState = { ok?: boolean; message?: string; error?: string; fieldErrors?: Record<string, string> };

export const text = (fd: FormData, key: string): string => {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
};
export const bool = (fd: FormData, key: string): boolean => fd.get(key) === "on" || fd.get(key) === "true";
/** "" -> null, number -> number, junk -> NaN (rejected by validation). */
export const numOrNull = (fd: FormData, key: string): number | null => {
  const t = text(fd, key);
  if (!t) return null;
  return Number(t);
};
export const intOrNull = (fd: FormData, key: string): number | null => {
  const n = numOrNull(fd, key);
  return n === null ? null : Number.isInteger(n) ? n : NaN;
};

export function fieldErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const k = String(issue.path[0] ?? "form");
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}

export const firstError = (errors: Record<string, string>) => Object.values(errors)[0] ?? "Please check the form.";
