import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const CANADIAN_POSTAL_REGEX =
  /^[ABCEGHJ-NPRSTVXY][0-9][ABCEGHJ-NPRSTV-Z][ -]?[0-9][ABCEGHJ-NPRSTV-Z][0-9]$/i;

export function normalizePostalCode(postal: string): string {
  return postal.replace(/\s+/g, "").toUpperCase();
}

export function formatPostalCodeInput(rawInput: string): string {
  const raw = rawInput
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
  return raw.length > 3 ? `${raw.slice(0, 3)} ${raw.slice(3)}` : raw;
}

export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function isStaffRole(role?: string | null): boolean {
  return role === "admin" || role === "employee";
}

export function resolveManufacturer(
  manufacturer?: string,
  otherManufacturer?: string,
  fallback = ""
): string {
  if (manufacturer === "Other") {
    return otherManufacturer?.trim() || fallback;
  }
  return manufacturer || fallback;
}

export function getSafeCallbackUrl(
  url?: string | null,
  fallback = "/account"
): string {
  if (
    !url ||
    !url.startsWith("/") ||
    url.startsWith("//") ||
    url.startsWith("/\\")
  ) {
    return fallback;
  }
  return url;
}

export function formatShortDate(value?: string | null, fallback = "—"): string {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date.toLocaleDateString();
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatCountLabel(
  count: number,
  singular: string,
  plural = `${singular}s`
): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
