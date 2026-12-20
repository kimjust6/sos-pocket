import PocketBase from "pocketbase";
import { POCKETBASE_URL } from "@/lib/pocketbase-config";
import { TypedPocketBase } from "@/pocketbase-types";

let pb: TypedPocketBase | null = null;

/**
 * Get the PocketBase client instance (browser singleton).
 */
export function getPocketBase(): TypedPocketBase {
  if (!pb) {
    pb = new PocketBase(POCKETBASE_URL) as TypedPocketBase;
  }
  return pb;
}

/**
 * Build a public PocketBase file URL from a record and filename (or array of filenames).
 */
export function getPocketBaseFileUrl(
  record: { id: string; collectionId?: string; collectionName?: string },
  filename?: string | string[] | null
): string | null {
  const file = Array.isArray(filename) ? filename[0] : filename;
  if (!file) return null;
  if (file.startsWith("http://") || file.startsWith("https://")) return file;
  const col = record.collectionId || record.collectionName || "resole_items";
  return `${POCKETBASE_URL}/api/files/${col}/${record.id}/${file}`;
}

export function syncAuthCookie() {
  if (typeof document === "undefined") return;
  const client = getPocketBase();
  const isHttps =
    typeof window !== "undefined" && window.location.protocol === "https:";
  document.cookie = client.authStore.exportToCookie({
    httpOnly: false,
    secure: isHttps,
    sameSite: "Lax",
  });
}

export function clearAuthCookie() {
  if (typeof document === "undefined") return;
  document.cookie =
    "pb_auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax;";
}
