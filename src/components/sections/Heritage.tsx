"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function Heritage() {
  const { dict } = useLang();
  const h = dict.heritage;
  const lineRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: "top center",
          ease: "none",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top 60%",
            end: "bottom 75%",
            scrub: 0.6,
          },
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="heritage" ref={rootRef} className="relative overflow-hidden py-24 md:py-36">
      {/* faint watermark year */}
      <span
        className="notranslate pointer-events-none absolute -right-10 top-16 font-display text-[24vw] font-bold leading-none text-charcoal/60 select-none"
        aria-hidden
        data-parallax="0.12"
      >
        1970
      </span>

      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={h.eyebrow} title={h.title} />

        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          {/* founder story */}
          <div>
            <div className="gold-frame img-grade max-w-xs" data-reveal="left">
              <Image
                src="/images/heritage-sheikh.webp"
                alt="The late Sheikh Abu Bakar bin Ahmad Banafee"
                width={708}
                height={834}
                className="w-full object-cover sepia-[0.25]"
              />
            </div>
            <p className="mt-10 max-w-md text-sm leading-[1.9] text-mist" data-reveal>
              {h.story}
            </p>
          </div>

          {/* timeline */}
          <div className="relative pl-10 md:pl-16">
            <div className="absolute left-2 top-2 bottom-2 w-px bg-gold/15 md:left-4">
              <div ref={lineRef} className="h-full w-full bg-gradient-to-b from-gold-deep via-gold to-gold-deep" />
            </div>

            <div className="space-y-16 md:space-y-24">
              {h.timeline.map((t, i) => (
                <div key={i} className="relative" data-reveal>
                  <span
                    className="absolute -left-10 top-3 h-3 w-3 rounded-full border border-gold bg-ink md:-left-16"
                    style={{ transform: "translateX(1px)" }}
                    aria-hidden
                  />
                  <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
                    <div>
                      <div className="notranslate timeline-year text-gold-gradient">{t.year}</div>
                      <h3 className="font-display mt-3 text-xl text-bone">{t.title}</h3>
                      <p className="mt-3 max-w-sm text-sm leading-relaxed text-mist">{t.desc}</p>
                    </div>
                    <div className="img-grade max-w-xs justify-self-start border border-gold/20 md:justify-self-end">
                      <Image
                        src={t.img}
                        alt={t.title}
                        width={640}
                        height={380}
                        className="w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
