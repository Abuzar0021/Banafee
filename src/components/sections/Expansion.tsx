"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function Expansion() {
  const { dict } = useLang();
  const e = dict.expansion;
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const track = trackRef.current!;
        const pin = pinRef.current!;
        const distance = () => track.scrollWidth - window.innerWidth;
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      }
    );
    return () => mm.revert();
  }, []);

  return (
    <section id="expansion" className="relative overflow-hidden py-24 md:pt-36 md:pb-0">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={e.eyebrow} title={e.title} sub={e.sub} />
      </div>

      {/* horizontal pinned gallery on desktop; swipe on mobile */}
      <div ref={pinRef} className="lg:h-screen lg:flex lg:items-center">
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-8 md:px-8 lg:snap-none lg:overflow-visible lg:pb-0 lg:pr-[40vw]"
        >
          {e.types.map((t) => (
            <article
              key={t.no}
              className="card-lux group w-[82vw] max-w-[420px] shrink-0 snap-center overflow-hidden sm:w-[380px]"
            >
              <div className="img-grade relative aspect-[4/3]">
                <Image
                  src={t.img}
                  alt={`${t.name} outlet concept`}
                  fill
                  sizes="420px"
                  className="object-cover"
                />
                <span className="notranslate absolute left-4 top-3 z-10 font-display text-5xl font-bold text-gold-bright/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                  {t.no}
                </span>
              </div>
              <div className="p-7">
                <h3 className="font-display text-xl text-bone">{t.name}</h3>
                <p className="mt-3 min-h-[3.6rem] text-[0.78rem] leading-relaxed text-mist">
                  {t.locations}
                </p>
                <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-gold/15 pt-5 text-center">
                  {[
                    [e.menuLabel, t.menu],
                    [e.modelLabel, t.model],
                    [e.targetLabel, t.target],
                  ].map(([label, val], j) => (
                    <div key={j}>
                      <dt className="text-[0.56rem] tracking-[0.2em] uppercase text-ash">
                        {label}
                      </dt>
                      <dd className="mt-1.5 text-[0.72rem] leading-snug text-gold-bright">
                        {val}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          ))}

          {/* closing card: franchise package */}
          <article className="card-lux flex w-[82vw] max-w-[420px] shrink-0 snap-center flex-col justify-between border-gold/40 p-9 sm:w-[380px]">
            <div>
              <span className="font-display text-6xl text-gold/30">RM</span>
              <h3 className="font-display mt-4 text-2xl text-bone">{e.packageTitle}</h3>
              <p className="mt-5 text-sm leading-[1.85] text-mist">{e.packageDesc}</p>
            </div>
            <a href="#contact" className="btn-gold mt-8 w-fit">
              {e.packageCta}
            </a>
          </article>
        </div>
      </div>

      {/* proposed locations */}
      <div className="mx-auto max-w-7xl px-5 md:px-8 py-20">
        <h3 className="eyebrow" data-reveal>
          {e.locationsTitle}
        </h3>
        <div className="mt-8 flex flex-wrap gap-3" data-reveal-group>
          {e.locationsList.map((loc, i) => (
            <span
              key={i}
              className="notranslate border border-gold/20 px-5 py-2.5 font-display text-sm text-bone transition-colors hover:border-gold/60 hover:text-gold-bright"
            >
              {loc}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
