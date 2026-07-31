"use client";

import { useCallback, useEffect, useState } from "react";
import { MediaPicker } from "./MediaPicker";
import { dictionaries } from "@/lib/i18n";

type Locale = "en" | "ms";
type Path = (string | number)[];
type JsonRecord = Record<string, unknown>;
type SiteContent = { en: JsonRecord; ms: JsonRecord };

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  return data as T;
}

const SECTION_LABELS: Record<string, string> = {
  meta: "SEO / Meta",
  nav: "Navigation",
  hero: "Hero",
  marquee: "Marquee",
  about: "About",
  mission: "Mission",
  problem: "Problem",
  brands: "Brands",
  heritage: "Heritage",
  leadership: "Leadership",
  market: "Market",
  strategy: "Strategy",
  expansion: "Investment / Expansion",
  growth: "Growth",
  model: "Business Model",
  gallery: "Gallery / Our Footprint",
  invest: "Invest CTA",
  news: "News (UI labels)",
  contact: "Contact",
  footer: "Footer",
  misc: "Misc",
};
const SECTION_ORDER = Object.keys(SECTION_LABELS);

/* ---------------- generic immutable path helpers ----------------
 * The content tree is arbitrary-depth JSON (21 sections of the same shape
 * as src/lib/i18n.ts's Dict). A hand-typed editor per section would mean 21
 * bespoke forms; instead this walks the *actual loaded value* at runtime —
 * its shape can't drift from Dict because it IS the loaded Dict. */

function getAt(obj: unknown, path: Path): unknown {
  return path.reduce<unknown>((acc, key) => {
    if (acc == null) return undefined;
    return (acc as JsonRecord)[key as string];
  }, obj);
}

function setAt(obj: unknown, path: Path, value: unknown): unknown {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  const isArr = Array.isArray(obj);
  const clone: JsonRecord | unknown[] = isArr ? [...(obj as unknown[])] : { ...((obj as JsonRecord) ?? {}) };
  const child = (clone as JsonRecord)[head as string];
  (clone as JsonRecord)[head as string] = setAt(child, rest, value);
  return clone;
}

function blankTemplate(sample: unknown): unknown {
  if (typeof sample === "string") return "";
  if (typeof sample === "number") return 0;
  if (Array.isArray(sample)) return [];
  if (sample && typeof sample === "object") {
    const out: JsonRecord = {};
    for (const [k, v] of Object.entries(sample as JsonRecord)) out[k] = blankTemplate(v);
    return out;
  }
  return sample;
}

/* ---------------- editor ---------------- */

export default function ContentEditor() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());
  const [pickerPath, setPickerPath] = useState<Path | null>(null);

  useEffect(() => {
    api<SiteContent>("/api/admin/content")
      .then(setContent)
      .catch((e) => setMessage(e instanceof Error ? e.message : "Failed to load content"));
  }, []);

  const update = useCallback((path: Path, locale: Locale | "both", value: unknown) => {
    setContent((prev) => {
      if (!prev) return prev;
      if (locale === "both") {
        return { en: setAt(prev.en, path, value) as JsonRecord, ms: setAt(prev.ms, path, value) as JsonRecord };
      }
      return { ...prev, [locale]: setAt(prev[locale], path, value) as JsonRecord };
    });
    setDirty(true);
  }, []);

  const addItem = useCallback((path: Path) => {
    setContent((prev) => {
      if (!prev) return prev;
      const enArr = (getAt(prev.en, path) as unknown[]) ?? [];
      const msArr = (getAt(prev.ms, path) as unknown[]) ?? [];
      const fallbackArr = getAt(dictionaries.en, path) as unknown[] | undefined;
      const template = blankTemplate(enArr[0] ?? msArr[0] ?? fallbackArr?.[0] ?? "");
      return {
        en: setAt(prev.en, path, [...enArr, template]) as JsonRecord,
        ms: setAt(prev.ms, path, [...msArr, template]) as JsonRecord,
      };
    });
    setDirty(true);
  }, []);

  const removeItem = useCallback((path: Path, index: number) => {
    setContent((prev) => {
      if (!prev) return prev;
      const enArr = (getAt(prev.en, path) as unknown[]) ?? [];
      const msArr = (getAt(prev.ms, path) as unknown[]) ?? [];
      return {
        en: setAt(prev.en, path, enArr.filter((_, i) => i !== index)) as JsonRecord,
        ms: setAt(prev.ms, path, msArr.filter((_, i) => i !== index)) as JsonRecord,
      };
    });
    setDirty(true);
  }, []);

  const moveItem = useCallback((path: Path, index: number, dir: -1 | 1) => {
    const swap = (arr: unknown[]) => {
      const j = index + dir;
      if (j < 0 || j >= arr.length) return arr;
      const copy = [...arr];
      [copy[index], copy[j]] = [copy[j], copy[index]];
      return copy;
    };
    setContent((prev) => {
      if (!prev) return prev;
      const enArr = (getAt(prev.en, path) as unknown[]) ?? [];
      const msArr = (getAt(prev.ms, path) as unknown[]) ?? [];
      return {
        en: setAt(prev.en, path, swap(enArr)) as JsonRecord,
        ms: setAt(prev.ms, path, swap(msArr)) as JsonRecord,
      };
    });
    setDirty(true);
  }, []);

  const saveAll = async () => {
    if (!content) return;
    setSaving(true);
    setMessage(null);
    try {
      for (const locale of ["en", "ms"] as const) {
        await api("/api/admin/content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale, data: content[locale] }),
        });
      }
      setDirty(false);
      setMessage("Saved — live on the site now.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (!content) return <p className="text-mist">{message ?? "Loading content…"}</p>;

  const toggle = (key: string) =>
    setOpenSections((s) => {
      const next = new Set(s);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-5 mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-gold/15 bg-ink/95 px-5 py-4 backdrop-blur">
        <p className="text-[0.7rem] tracking-[0.2em] uppercase text-mist">
          {dirty ? "Unsaved changes" : "All changes saved"}
        </p>
        <div className="flex items-center gap-3">
          {message && <span className="text-xs text-gold">{message}</span>}
          <button
            onClick={saveAll}
            disabled={saving || !dirty}
            className="btn-gold !py-2.5 !px-6 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "Saving…" : "Save All Changes"}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {SECTION_ORDER.filter((key) => key in content.en).map((key) => (
          <div key={key} className="border border-gold/15">
            <button
              type="button"
              onClick={() => toggle(key)}
              className="flex w-full items-center justify-between px-5 py-4 text-left text-[0.72rem] tracking-[0.2em] uppercase text-gold transition-colors hover:bg-charcoal/40"
            >
              {SECTION_LABELS[key]}
              <span className="text-gold/60">{openSections.has(key) ? "−" : "+"}</span>
            </button>
            {openSections.has(key) && (
              <div className="space-y-5 border-t border-gold/15 p-5">
                <FieldGroup
                  path={[key]}
                  enValue={content.en[key]}
                  msValue={content.ms[key]}
                  update={update}
                  addItem={addItem}
                  removeItem={removeItem}
                  moveItem={moveItem}
                  openPicker={setPickerPath}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {pickerPath && (
        <MediaPicker
          onClose={() => setPickerPath(null)}
          onPick={(url) => {
            update(pickerPath, "both", url);
            setPickerPath(null);
          }}
        />
      )}
    </div>
  );
}

/* ---------------- recursive field renderer ---------------- */

type FieldGroupProps = {
  path: Path;
  enValue: unknown;
  msValue: unknown;
  label?: string;
  update: (path: Path, locale: Locale | "both", value: unknown) => void;
  addItem: (path: Path) => void;
  removeItem: (path: Path, index: number) => void;
  moveItem: (path: Path, index: number, dir: -1 | 1) => void;
  openPicker: (path: Path) => void;
};

function LabeledField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="mb-1.5 block text-[0.66rem] tracking-[0.2em] uppercase text-gold">{label}</span>
      {children}
    </div>
  );
}

function FieldGroup({ path, enValue, msValue, label, update, addItem, removeItem, moveItem, openPicker }: FieldGroupProps) {
  const key = path[path.length - 1];
  const fieldLabel = label ?? String(key);

  // Numbers aren't language-specific (chart data, stat values) — one input, mirrored to both locales.
  if (typeof enValue === "number") {
    return (
      <LabeledField label={fieldLabel}>
        <input
          type="number"
          value={enValue}
          onChange={(e) => update(path, "both", Number(e.target.value))}
          className="admin-input w-full max-w-[10rem]"
        />
      </LabeledField>
    );
  }

  // Images: the only string field keyed "img" in this content tree — same photo for
  // both languages, so one input + picker, mirrored to both locales.
  if (key === "img" && typeof enValue === "string") {
    return (
      <LabeledField label="Image">
        <div className="flex items-center gap-3">
          <input
            value={enValue}
            onChange={(e) => update(path, "both", e.target.value)}
            className="admin-input flex-1"
          />
          <button type="button" onClick={() => openPicker(path)} className="btn-ghost shrink-0 !px-4 !py-2">
            Pick
          </button>
        </div>
        {enValue && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={enValue} alt="" className="mt-2 h-20 w-32 border border-gold/15 object-cover" />
        )}
      </LabeledField>
    );
  }

  if (typeof enValue === "string") {
    const msStr = typeof msValue === "string" ? msValue : "";
    const long = enValue.length > 60 || msStr.length > 60;
    return (
      <LabeledField label={fieldLabel}>
        <div className="grid gap-2 sm:grid-cols-2">
          <div>
            <span className="mb-1 block text-[0.58rem] tracking-[0.18em] uppercase text-ash">EN</span>
            {long ? (
              <textarea
                value={enValue}
                onChange={(e) => update(path, "en", e.target.value)}
                rows={3}
                className="admin-input w-full"
              />
            ) : (
              <input
                value={enValue}
                onChange={(e) => update(path, "en", e.target.value)}
                className="admin-input w-full"
              />
            )}
          </div>
          <div>
            <span className="mb-1 block text-[0.58rem] tracking-[0.18em] uppercase text-ash">MS</span>
            {long ? (
              <textarea
                value={msStr}
                onChange={(e) => update(path, "ms", e.target.value)}
                rows={3}
                className="admin-input w-full"
              />
            ) : (
              <input
                value={msStr}
                onChange={(e) => update(path, "ms", e.target.value)}
                className="admin-input w-full"
              />
            )}
          </div>
        </div>
      </LabeledField>
    );
  }

  if (Array.isArray(enValue)) {
    const items = enValue;
    const msArr = Array.isArray(msValue) ? msValue : [];
    const isObjectArray = items.length > 0 && typeof items[0] === "object" && items[0] !== null;

    return (
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[0.66rem] tracking-[0.2em] uppercase text-gold">{fieldLabel}</span>
          <button
            type="button"
            onClick={() => addItem(path)}
            className="text-[0.62rem] tracking-[0.18em] uppercase text-gold hover:text-gold-bright"
          >
            + Add
          </button>
        </div>
        <div className="space-y-3">
          {items.map((item, i) => (
            <div key={i} className="border border-gold/10 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[0.6rem] tracking-[0.16em] uppercase text-ash">#{i + 1}</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => moveItem(path, i, -1)}
                    disabled={i === 0}
                    className="text-gold/70 hover:text-gold disabled:opacity-30"
                    aria-label="Move up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(path, i, 1)}
                    disabled={i === items.length - 1}
                    className="text-gold/70 hover:text-gold disabled:opacity-30"
                    aria-label="Move down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(path, i)}
                    className="text-[0.62rem] tracking-[0.16em] uppercase text-red-300 hover:text-red-400"
                  >
                    Remove
                  </button>
                </div>
              </div>
              {isObjectArray ? (
                <div className="space-y-4">
                  {Object.keys(item as JsonRecord).map((k) => (
                    <FieldGroup
                      key={k}
                      path={[...path, i, k]}
                      enValue={(item as JsonRecord)[k]}
                      msValue={(msArr[i] as JsonRecord | undefined)?.[k]}
                      label={k}
                      update={update}
                      addItem={addItem}
                      removeItem={removeItem}
                      moveItem={moveItem}
                      openPicker={openPicker}
                    />
                  ))}
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    value={String(item)}
                    onChange={(e) => update([...path, i], "en", e.target.value)}
                    className="admin-input"
                    placeholder="EN"
                  />
                  <input
                    value={String(msArr[i] ?? "")}
                    onChange={(e) => update([...path, i], "ms", e.target.value)}
                    className="admin-input"
                    placeholder="MS"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (enValue && typeof enValue === "object") {
    return (
      <div className="space-y-4 border-l border-gold/10 pl-4">
        {label && <p className="text-[0.66rem] tracking-[0.2em] uppercase text-gold">{fieldLabel}</p>}
        {Object.keys(enValue as JsonRecord).map((k) => (
          <FieldGroup
            key={k}
            path={[...path, k]}
            enValue={(enValue as JsonRecord)[k]}
            msValue={(msValue as JsonRecord | undefined)?.[k]}
            label={k}
            update={update}
            addItem={addItem}
            removeItem={removeItem}
            moveItem={moveItem}
            openPicker={openPicker}
          />
        ))}
      </div>
    );
  }

  return null;
}
