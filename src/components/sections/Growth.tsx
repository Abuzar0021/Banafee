"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function Growth() {
  const { dict } = useLang();
  const g = dict.growth;
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".growth-bar", {
        scaleY: 0,
        transformOrigin: "bottom center",
        duration: 1.3,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: { trigger: chartRef.current, start: "top 82%" },
      });
    }, chartRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="growth" className="relative bg-coal py-24 md:py-36">
      <div className="gold-hairline absolute top-0 left-0 right-0" data-line />
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={g.eyebrow} title={g.title} />

        <div className="grid items-end gap-14 lg:grid-cols-2">
          <div>
            <p className="text-sm leading-[1.9] text-mist" data-reveal>
              {g.desc}
            </p>

            <div className="mt-10 border border-gold/20" data-reveal>
              <div className="border-b border-gold/20 bg-charcoal/50 px-7 py-4">
                <h3 className="font-display text-lg text-bone">{g.forecastTitle}</h3>
                <p className="mt-1 text-[0.65rem] tracking-[0.18em] uppercase text-ash">
                  {g.forecastNote}
                </p>
              </div>
              <dl>
                {g.forecast.map((f, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-4 border-b border-gold/10 px-7 py-4 last:border-0"
                  >
                    <dt className="text-sm text-mist">{f.label}</dt>
                    <dd className="notranslate font-display text-lg font-semibold text-gold-bright whitespace-nowrap">
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* chart */}
          <div ref={chartRef}>
            <div className="flex items-end justify-between gap-4 border-b border-gold/25 px-2" style={{ height: "320px" }}>
              {g.chart.map((c, i) => (
                <div key={i} className="flex h-full flex-1 items-end justify-center gap-2">
                  <div
                    className="growth-bar w-full max-w-[3.2rem] bg-smoke"
                    style={{ height: `${c.existing}%` }}
                    title={`${g.legendExisting} ${c.year}`}
                  />
                  <div
                    className="growth-bar w-full max-w-[3.2rem] bg-gradient-to-t from-gold-deep via-gold to-gold-bright"
                    style={{ height: `${c.potential}%` }}
                    title={`${g.legendPotential} ${c.year}`}
                  />
                </div>
              ))}
            </div>
            <div className="notranslate mt-3 flex justify-between gap-4 px-2">
              {g.chart.map((c, i) => (
                <span key={i} className="flex-1 text-center font-display text-sm text-mist">
                  {c.year}
                </span>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-center gap-8 text-[0.7rem] uppercase tracking-[0.2em]">
              <span className="flex items-center gap-2 text-ash">
                <span className="h-3 w-3 bg-smoke" /> {g.legendExisting}
              </span>
              <span className="flex items-center gap-2 text-gold">
                <span className="h-3 w-3 bg-gradient-to-t from-gold-deep to-gold-bright" />{" "}
                {g.legendPotential}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
