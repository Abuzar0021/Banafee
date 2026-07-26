"use client";

import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function Model() {
  const { dict } = useLang();
  const m = dict.model;

  return (
    <section id="model" className="mx-auto max-w-7xl px-5 md:px-8 py-24 md:py-36">
      <SectionHead eyebrow={m.eyebrow} title={m.title} sub={m.desc} center />

      {/* supply flow */}
      <div className="flex flex-wrap items-center justify-center gap-y-6" data-reveal-group>
        {m.flow.map((step, i) => (
          <div key={i} className="flex items-center">
            <div className="card-lux flex h-28 w-36 flex-col items-center justify-center gap-2 md:h-32 md:w-44">
              <span className="font-display text-2xl text-gold/40">{i + 1}</span>
              <span className="px-2 text-center text-[0.72rem] tracking-[0.14em] uppercase text-bone">
                {step}
              </span>
            </div>
            {i < m.flow.length - 1 && (
              <span className="mx-2 hidden text-gold md:block" aria-hidden>
                <svg width="28" height="12" viewBox="0 0 28 12" fill="none">
                  <path d="M0 6h24m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1" />
                </svg>
              </span>
            )}
          </div>
        ))}
      </div>

      {/* chain */}
      <div className="mt-14 flex flex-wrap items-center justify-center gap-3" data-reveal>
        {m.chain.map((c, i) => (
          <span key={i} className="flex items-center gap-3 text-[0.74rem] tracking-[0.2em] uppercase">
            <span className={i === 0 ? "text-gold" : "text-mist"}>{c}</span>
            {i < m.chain.length - 1 && (
              <span className="h-px w-8 bg-gold/40" aria-hidden />
            )}
          </span>
        ))}
      </div>
    </section>
  );
}
