"use client";

import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function Problem() {
  const { dict } = useLang();
  const p = dict.problem;

  return (
    <section className="mx-auto max-w-7xl px-5 md:px-8 py-24 md:py-32">
      <SectionHead eyebrow={p.eyebrow} title={p.title} />
      <div className="grid gap-6 md:grid-cols-3" data-reveal-group>
        {p.items.map((item, i) => (
          <div key={i} className="card-lux group p-9">
            <span className="font-display text-5xl font-bold text-outline-gold transition-colors duration-500 group-hover:text-gold/60">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="font-display mt-6 text-xl text-bone">{item.title}</h3>
            <p className="mt-4 text-sm leading-relaxed text-mist">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
