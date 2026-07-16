"use client";

import Image from "next/image";
import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function Leadership() {
  const { dict } = useLang();
  const l = dict.leadership;

  return (
    <section id="leadership" className="relative bg-coal py-24 md:py-36">
      <div className="gold-hairline absolute top-0 left-0 right-0" data-line />
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={l.eyebrow} title={l.title} center />

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4" data-reveal-group>
          {l.people.map((p, i) => (
            <article key={i} className="card-lux flex flex-col items-center p-8 text-center">
              <div className="gold-ring relative h-36 w-36 overflow-hidden rounded-full">
                <Image
                  src={p.img}
                  alt={`Portrait of ${p.name}`}
                  fill
                  sizes="144px"
                  className="object-cover"
                />
              </div>
              <h3 className="notranslate font-display mt-7 text-lg leading-snug text-bone">
                {p.name}
              </h3>
              <p className="mt-2 text-[0.66rem] tracking-[0.28em] uppercase text-gold">
                {p.role}
              </p>
              <div className="gold-hairline my-4 w-12" />
              <p className="text-[0.8rem] leading-relaxed text-mist">{p.note}</p>
            </article>
          ))}
        </div>

        {/* wider team */}
        <div className="mt-20">
          <h3 className="eyebrow justify-center w-full" data-reveal>
            {l.teamTitle}
          </h3>
          <div
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
            data-reveal-group
          >
            {l.team.map((t, i) => (
              <div
                key={i}
                className="flex items-center gap-3 border border-gold/15 bg-charcoal/60 px-4 py-2.5 transition-colors hover:border-gold/40"
              >
                <span className="notranslate flex h-8 w-8 items-center justify-center rounded-full border border-gold/30 font-display text-xs text-gold">
                  {t.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                </span>
                <span>
                  <span className="notranslate block text-sm text-bone">{t.name}</span>
                  <span className="block text-[0.62rem] uppercase tracking-[0.18em] text-ash">
                    {t.role}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
