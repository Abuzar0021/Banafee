import { unstable_cache, revalidateTag } from "next/cache";
import { getStorage } from "./storage";
import { dictionaries, type Dict } from "./i18n";

export type Locale = "en" | "ms";
export type SiteContent = { en: Dict; ms: Dict };

const DIR = "content/site";
const TAG = "site-content";

/** True if every top-level key of the fallback shape is present. Cheap
 * structural guard against a truncated/corrupt JSON file breaking the site —
 * not a full schema validator, just enough to fail safe. */
function hasShape(value: unknown, fallback: Dict): value is Dict {
  if (!value || typeof value !== "object") return false;
  return Object.keys(fallback).every((key) => key in (value as object));
}

async function readLocale(locale: Locale): Promise<Dict> {
  const fallback = dictionaries[locale];
  const storage = getStorage();
  const raw = await storage.read(`${DIR}/${locale}.json`);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw.toString("utf-8"));
    return hasShape(parsed, fallback) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

const readCached = unstable_cache(
  async (): Promise<SiteContent> => ({
    en: await readLocale("en"),
    ms: await readLocale("ms"),
  }),
  ["site-content"],
  { tags: [TAG] }
);

export async function getSiteContent(): Promise<SiteContent> {
  return readCached();
}

export async function saveSiteContent(locale: Locale, data: Dict): Promise<void> {
  if (!hasShape(data, dictionaries[locale])) {
    throw new Error("Content is missing expected sections — refusing to save.");
  }
  const storage = getStorage();
  await storage.write(
    `${DIR}/${locale}.json`,
    Buffer.from(JSON.stringify(data, null, 2), "utf-8"),
    `content: update site content (${locale})`
  );
  revalidateTag(TAG);
}
