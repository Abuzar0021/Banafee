"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useLang } from "../LanguageProvider";

export default function Hero() {
  const { dict } = useLang();
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power4.out" } })
        .fromTo(".hero-bg", { scale: 1.18 }, { scale: 1, duration: 7, ease: "power2.out" }, 0)
        .from(".hero-eyebrow", { autoAlpha: 0, y: 24, duration: 1 }, 0.4)
        .from(".hero-title", { autoAlpha: 0, y: 80, duration: 1.4 }, 0.55)
        .from(".hero-tagline", { autoAlpha: 0, y: 30, duration: 1 }, 1.0)
        .from(".hero-line", { scaleX: 0, duration: 1.2, ease: "power3.inOut" }, 1.1)
        .from(".hero-sub", { autoAlpha: 0, y: 24, duration: 1 }, 1.25)
        .from(".hero-ctas > *", { autoAlpha: 0, y: 20, stagger: 0.12, duration: 0.8 }, 1.45)
        .from(".hero-scroll", { autoAlpha: 0, duration: 1 }, 2);
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden"
    >
      {/* background */}
      <div className="absolute inset-0" aria-hidden>
        <div className="hero-bg absolute inset-0" data-parallax="0.18">
          <Image
            src="/images/hero-express-store.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-35 saturate-[0.7] brightness-[0.8]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/45 to-ink" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(90% 60% at 50% 42%, transparent 30%, rgba(10,10,10,0.55) 100%)",
          }}
        />
      </div>

      {/* gold corner details */}
      <div className="pointer-events-none absolute inset-6 md:inset-10 z-10" aria-hidden>
        <span className="absolute left-0 top-0 h-10 w-10 border-l border-t border-gold/40" />
        <span className="absolute right-0 top-0 h-10 w-10 border-r border-t border-gold/40" />
        <span className="absolute bottom-0 left-0 h-10 w-10 border-b border-l border-gold/40" />
        <span className="absolute bottom-0 right-0 h-10 w-10 border-b border-r border-gold/40" />
      </div>

      <div className="relative z-20 mx-auto max-w-5xl px-5 pt-24 pb-20 text-center">
        <p className="hero-eyebrow text-[0.6rem] md:text-xs tracking-[0.18em] sm:tracking-[0.3em] md:tracking-[0.42em] uppercase text-gold">
          {dict.hero.eyebrow}
        </p>
        <h1 className="hero-title notranslate font-display mt-6 text-[17vw] leading-[0.95] font-bold tracking-[0.06em] text-gold-gradient text-gold-shimmer md:text-[9.5rem]">
          BANAFEE
        </h1>
        <p className="hero-tagline font-display mt-5 text-2xl md:text-4xl italic text-bone">
          {dict.hero.tagline}
        </p>
        <div className="hero-line gold-hairline mx-auto mt-8 w-56 md:w-96" />
        <p className="hero-sub mx-auto mt-8 max-w-xl text-sm md:text-base leading-relaxed text-mist">
          {dict.hero.sub}
        </p>
        <div className="hero-ctas mt-10 flex flex-wrap items-center justify-center gap-4">
          <a href="#about" className="btn-gold">
            {dict.hero.cta1}
          </a>
          <a href="#expansion" className="btn-ghost">
            {dict.hero.cta2}
          </a>
        </div>
      </div>

      <div className="hero-scroll absolute bottom-8 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center gap-3">
        <span className="text-[0.6rem] tracking-[0.34em] uppercase text-ash">
          {dict.hero.scroll}
        </span>
        <span className="relative h-12 w-px overflow-hidden bg-gold/20">
          <span className="absolute inset-x-0 top-0 h-4 animate-[scrolldrip_1.8s_ease-in-out_infinite] bg-gold" />
        </span>
      </div>

      <style jsx>{`
        @keyframes scrolldrip {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(400%);
          }
        }
      `}</style>
    </section>
  );
}
