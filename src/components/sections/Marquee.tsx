"use client";

import { useLang } from "../LanguageProvider";

export default function Marquee() {
  const { dict } = useLang();
  const items = dict.marquee;
  const row = (key: string) => (
    <div key={key} className="flex shrink-0 items-center">
      {items.map((v, i) => (
        <span key={i} className="flex items-center">
          <span className="font-display px-8 text-2xl md:text-4xl font-semibold text-outline-gold whitespace-nowrap">
            {v}
          </span>
          <span className="text-gold text-xl" aria-hidden>
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="relative overflow-hidden border-y border-gold/15 bg-coal py-6">
      <div className="marquee-track">
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}
