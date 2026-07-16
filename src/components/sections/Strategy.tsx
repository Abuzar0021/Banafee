"use client";

import { useLang } from "../LanguageProvider";

export default function Strategy() {
  const { dict } = useLang();
  const s = dict.strategy;

  return (
    <section id="strategy" className="relative overflow-hidden bg-coal py-24 md:py-36">
      <div className="gold-hairline absolute top-0 left-0 right-0" data-line />
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <span className="eyebrow" data-reveal>
              {s.eyebrow}
            </span>
            <h2 className="font-display mt-5 text-4xl md:text-6xl font-semibold leading-[1.08] text-bone" data-reveal>
              {s.title}
            </h2>
            <p className="font-display mt-4 text-xl italic text-gold" data-reveal>
              {s.sub}
            </p>

            <div className="mt-12 flex items-end gap-5" data-reveal>
              <span className="notranslate font-display text-[6rem] md:text-[8rem] font-bold leading-[0.85] text-gold-gradient">
                <span data-counter={100}>0</span>
              </span>
              <span className="mb-4 max-w-[10rem] text-[0.7rem] tracking-[0.24em] uppercase text-ash">
                {s.outletTarget}
              </span>
            </div>

            <p className="mt-10 max-w-xl text-sm leading-[1.85] text-mist" data-reveal>
              <strong className="text-bone">{s.globalTitle}.</strong> {s.globalDesc}
            </p>
          </div>

          <div className="space-y-6" data-reveal-group>
            {[s.accessibility, s.visibility, s.gtm].map((group, i) => (
              <div key={i} className="card-lux p-8">
                <h3 className="eyebrow">{group.title}</h3>
                <ul className="mt-5 flex flex-wrap gap-2.5">
                  {group.items.map((item, j) => (
                    <li
                      key={j}
                      className="border border-gold/25 bg-ink px-4 py-2 text-[0.78rem] text-bone transition-colors hover:border-gold/60 hover:text-gold-bright"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
