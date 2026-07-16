"use client";

import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function Market() {
  const { dict } = useLang();
  const m = dict.market;

  return (
    <section id="market" className="mx-auto max-w-7xl px-5 md:px-8 py-24 md:py-36">
      <SectionHead eyebrow={m.eyebrow} title={m.title} />

      {/* stats band */}
      <div className="grid gap-px border border-gold/15 bg-gold/15 md:grid-cols-3" data-reveal-group>
        {m.stats.map((s, i) => (
          <div key={i} className="bg-ink px-8 py-12 text-center">
            <div className="font-display text-4xl md:text-[3.2rem] font-bold leading-none text-gold-gradient">
              {s.prefix}
              <span data-counter={s.value}>0</span>
              {s.suffix}
            </div>
            <p className="mt-4 text-[0.7rem] tracking-[0.2em] uppercase text-ash">{s.label}</p>
          </div>
        ))}
      </div>

      {/* per-brand market cards */}
      <div className="mt-16 grid gap-8 lg:grid-cols-2">
        {[m.xpress, m.mart].map((brand, i) => (
          <div key={i} className="card-lux p-9 md:p-11" data-reveal={i === 0 ? "left" : "right"}>
            <h3 className="notranslate font-display text-2xl text-bone">{brand.title}</h3>
            <div className="gold-hairline my-6 w-16" style={{ marginLeft: 0 }} />
            <dl className="space-y-6">
              {[
                [m.labels.trends, brand.trends],
                [m.labels.audience, brand.audience],
                [m.labels.growth, brand.growth],
              ].map(([label, text], j) => (
                <div key={j}>
                  <dt className="text-[0.68rem] tracking-[0.28em] uppercase text-gold">{label}</dt>
                  <dd className="mt-2 text-sm leading-[1.8] text-mist">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
