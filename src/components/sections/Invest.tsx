"use client";

import Image from "next/image";
import { useLang } from "../LanguageProvider";

export default function Invest() {
  const { dict } = useLang();
  const v = dict.invest;

  return (
    <section className="relative overflow-hidden py-28 md:py-40">
      <div className="absolute inset-0" aria-hidden>
        <div data-parallax="0.15" className="absolute inset-[-10%]">
          <Image
            src="/images/outlet-mall.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-20 saturate-[0.6]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/70 to-ink" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-5 text-center">
        <div
          className="notranslate font-display text-[7rem] md:text-[10rem] font-bold leading-none text-gold-gradient text-gold-shimmer"
          data-reveal="scale"
        >
          100%
        </div>
        <h2 className="font-display mt-2 text-3xl md:text-5xl font-semibold text-bone" data-reveal>
          {v.title}
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-sm md:text-base leading-relaxed text-mist" data-reveal>
          {v.sub}
        </p>
        <div className="mt-10" data-reveal>
          <a href="#contact" className="btn-gold">
            {v.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
