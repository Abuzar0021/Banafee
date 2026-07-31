"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLang, autoLanguages } from "./LanguageProvider";
import Wordmark from "./Wordmark";

export default function Navbar() {
  const { dict, lang, setLang } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node))
        setLangOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLangOpen(false);
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const links = [
    { href: "/#about", label: dict.nav.about },
    { href: "/#brands", label: dict.nav.brands },
    { href: "/#heritage", label: dict.nav.heritage },
    { href: "/#leadership", label: dict.nav.leadership },
    { href: "/#expansion", label: dict.nav.expansion },
    { href: "/#gallery", label: dict.nav.gallery },
    { href: "/blog", label: dict.nav.news },
    { href: "/#contact", label: dict.nav.contact },
  ];

  const currentLabel =
    lang === "en" ? "EN" : lang === "ms" ? "BM" : lang.toUpperCase().slice(0, 2);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${
        scrolled ? "nav-blur py-3" : "py-5"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8 flex items-center justify-between">
        <Link href="/" aria-label="Banafee · home">
          <Wordmark />
        </Link>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {/* language switcher */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setLangOpen((v) => !v)}
              className="notranslate flex min-h-11 items-center gap-1.5 border border-gold/30 px-3.5 py-2.5 text-[0.68rem] tracking-[0.2em] text-gold hover:border-gold/70 transition-colors"
              aria-haspopup="menu"
              aria-expanded={langOpen}
              aria-label={dict.misc.language}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2c3 3.6 3 16.4 0 20M12 2c-3 3.6-3 16.4 0 20" />
              </svg>
              {currentLabel}
            </button>
            {langOpen && (
              <div
                role="menu"
                aria-label={dict.misc.language}
                className="notranslate absolute right-0 mt-2 w-56 max-h-96 overflow-y-auto bg-coal border border-gold/25 shadow-2xl shadow-black/60 z-50"
              >
                <div className="px-4 pt-3 pb-1 text-[0.6rem] tracking-[0.3em] uppercase text-ash">
                  {dict.misc.language}
                </div>
                {[
                  { code: "en", label: "English" },
                  { code: "ms", label: "Bahasa Melayu" },
                ].map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLang(l.code);
                      setLangOpen(false);
                    }}
                    role="menuitem"
                    className={`block min-h-11 w-full px-4 py-2.5 text-left text-sm hover:bg-charcoal transition-colors ${
                      lang === l.code ? "text-gold" : "text-bone"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
                <div className="px-4 pt-3 pb-1 text-[0.6rem] tracking-[0.3em] uppercase text-ash border-t border-gold/10 mt-1">
                  {dict.misc.autoTranslated}
                </div>
                {autoLanguages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLang(l.code);
                      setLangOpen(false);
                    }}
                    role="menuitem"
                    className={`block min-h-11 w-full px-4 py-2.5 text-left text-sm hover:bg-charcoal transition-colors ${
                      lang === l.code ? "text-gold" : "text-mist"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link href="/#contact" className="btn-gold hidden md:inline-flex !py-2.5 !px-5">
            {dict.nav.franchise}
          </Link>

          {/* mobile burger */}
          <button
            className="lg:hidden flex min-h-11 min-w-11 flex-col items-center justify-center gap-1.5"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <span className={`block h-px w-6 bg-gold transition-transform ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
            <span className={`block h-px w-6 bg-gold transition-transform ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      {/* mobile menu — `invisible` when closed removes it from the tab order
          (keyboard users can't reach hidden links) while still allowing the
          max-height/opacity slide transition. */}
      <div
        id="mobile-menu"
        className={`lg:hidden overflow-hidden transition-[max-height,opacity,visibility] duration-500 ${
          open
            ? "visible max-h-[460px] opacity-100 nav-blur"
            : "invisible max-h-0 opacity-0"
        }`}
      >
        <nav className="flex flex-col px-6 py-3" aria-label="Mobile">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="nav-link flex min-h-11 items-center !text-sm"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/#contact"
            className="btn-gold mt-3 w-fit !py-2.5 !px-5"
            onClick={() => setOpen(false)}
          >
            {dict.nav.franchise}
          </Link>
        </nav>
      </div>
    </header>
  );
}
