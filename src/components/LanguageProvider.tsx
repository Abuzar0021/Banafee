"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { dictionaries, autoLanguages, type Dict, type Locale } from "@/lib/i18n";

type LangContext = {
  lang: string;
  dict: Dict;
  setLang: (code: string) => void;
  isAuto: boolean;
};

const Ctx = createContext<LangContext>({
  lang: "en",
  dict: dictionaries.en,
  setLang: () => {},
  isAuto: false,
});

export const useLang = () => useContext(Ctx);

const STORAGE_KEY = "bnf-lang";
const GT_COOKIE = "googtrans";

function clearGoogleTransCookie() {
  const host = window.location.hostname;
  const domains = ["", host, "." + host];
  const parts = host.split(".");
  if (parts.length > 2) domains.push("." + parts.slice(-2).join("."));
  for (const d of domains) {
    document.cookie = `${GT_COOKIE}=; path=/; max-age=0${d ? `; domain=${d}` : ""}`;
  }
}

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement?: new (
          options: Record<string, unknown>,
          element: string
        ) => unknown;
      };
    };
  }
}

function loadGoogleTranslate(code: string) {
  document.cookie = `${GT_COOKIE}=/en/${code}; path=/`;
  const applyViaCombo = () => {
    const combo = document.querySelector<HTMLSelectElement>("select.goog-te-combo");
    if (combo) {
      combo.value = code;
      combo.dispatchEvent(new Event("change"));
      return true;
    }
    return false;
  };
  if (document.getElementById("gt-script")) {
    // Script already present — drive the hidden combo box.
    let tries = 0;
    const tick = () => {
      if (!applyViaCombo() && tries++ < 20) setTimeout(tick, 250);
    };
    tick();
    return;
  }
  let host = document.getElementById("google_translate_element");
  if (!host) {
    host = document.createElement("div");
    host.id = "google_translate_element";
    host.style.display = "none";
    document.body.appendChild(host);
  }
  window.googleTranslateElementInit = () => {
    const TE = window.google?.translate?.TranslateElement;
    if (TE) new TE({ pageLanguage: "en", autoDisplay: false }, "google_translate_element");
  };
  const s = document.createElement("script");
  s.id = "gt-script";
  s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  s.async = true;
  document.body.appendChild(s);
}

export function LanguageProvider({
  children,
  initialDictionaries,
}: {
  children: ReactNode;
  /** Server-fetched content for the two stored locales (en/ms), sourced
   * from the CMS with a bundled fallback — see src/lib/site-content.ts.
   * Auto-translated locales are unaffected; they're driven by the Google
   * Translate widget below, not by this data. */
  initialDictionaries: { en: Dict; ms: Dict };
}) {
  const [lang, setLangState] = useState("en");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored || stored === "en") return;
    setLangState(stored);
    if (!(stored in dictionaries)) {
      loadGoogleTranslate(stored);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang in dictionaries ? lang : lang.toLowerCase();
  }, [lang]);

  const setLang = useCallback(
    (code: string) => {
      const wasAuto = !(lang in dictionaries) && lang !== "en";
      localStorage.setItem(STORAGE_KEY, code);
      if (code in dictionaries) {
        if (wasAuto) {
          // Leaving machine translation: clear its cookie and reload for a clean DOM.
          clearGoogleTransCookie();
          window.location.reload();
          return;
        }
        setLangState(code);
      } else {
        setLangState(code);
        loadGoogleTranslate(code);
      }
    },
    [lang]
  );

  const dictLocale: Locale = (lang in dictionaries ? lang : "en") as Locale;
  const isAuto = !(lang in dictionaries);

  return (
    <Ctx.Provider value={{ lang, dict: initialDictionaries[dictLocale], setLang, isAuto }}>
      {children}
    </Ctx.Provider>
  );
}

export { autoLanguages };
