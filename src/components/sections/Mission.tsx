"use client";

import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function Mission() {
  const { dict } = useLang();
  const m = dict.mission;

  return (
    <section id="mission" className="relative bg-coal py-24 md:py-36">
      <div className="gold-hairline absolute top-0 left-0 right-0" data-line />
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={m.eyebrow} title={`${m.missionTitle} · ${m.visionTitle} · ${m.valuesTitle}`} center />

        <div className="grid gap-6 md:grid-cols-2" data-reveal-group>
          <div className="card-lux p-10 md:p-12">
            <span className="font-display text-6xl text-gold/25">01</span>
            <h3 className="eyebrow mt-6">{m.missionTitle}</h3>
            <p className="font-display mt-5 text-2xl md:text-[1.7rem] leading-snug text-bone">
              {m.mission}
            </p>
          </div>
          <div className="card-lux p-10 md:p-12">
            <span className="font-display text-6xl text-gold/25">02</span>
            <h3 className="eyebrow mt-6">{m.visionTitle}</h3>
            <p className="font-display mt-5 text-2xl md:text-[1.7rem] leading-snug text-bone">
              {m.vision}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-5" data-reveal-group>
          {m.values.map((v, i) => (
            <div key={i} className="card-lux p-7">
              <div className="gold-hairline w-10" style={{ marginLeft: 0, background: "linear-gradient(90deg, var(--color-gold), transparent)" }} />
              <h4 className="mt-5 font-display text-lg text-gold-bright leading-tight">
                {v.name}
              </h4>
              <p className="mt-3 text-[0.82rem] leading-relaxed text-mist">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
