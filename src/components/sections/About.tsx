"use client";

import Image from "next/image";
import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function About() {
  const { dict } = useLang();
  const a = dict.about;

  return (
    <section id="about" className="relative mx-auto max-w-7xl px-5 md:px-8 py-24 md:py-36">
      <SectionHead eyebrow={a.eyebrow} title={a.title} />

      <div className="grid items-center gap-14 lg:grid-cols-2">
        {/* image stack */}
        <div className="relative" data-reveal="left">
          <div className="gold-frame img-grade">
            <Image
              src="/images/about-city-night.webp"
              alt="Banafee Xpress illuminated at night in the city"
              width={685}
              height={462}
              className="w-full object-cover"
            />
          </div>
          <div
            className="img-grade absolute -bottom-10 -right-4 hidden w-2/5 border border-gold/30 shadow-2xl shadow-black/60 md:block"
            data-parallax="-0.08"
          >
            <Image
              src="/images/about-halal-shelf.webp"
              alt="Halal products on Banafee Mart shelves"
              width={510}
              height={322}
              className="w-full object-cover"
            />
          </div>
        </div>

        {/* copy */}
        <div>
          <p className="text-mist leading-[1.9]" data-reveal>
            {a.p1}
          </p>
          <p className="mt-6 text-mist leading-[1.9]" data-reveal>
            {a.p2}
          </p>
          <blockquote
            className="mt-8 border-l-2 border-gold pl-5 font-display text-lg italic text-bone"
            data-reveal
          >
            {a.founderFact}
          </blockquote>
        </div>
      </div>

      {/* facts */}
      <div
        className="mt-24 grid grid-cols-2 gap-px border border-gold/15 bg-gold/15 md:grid-cols-4"
        data-reveal-group
      >
        {a.facts.map((f, i) => (
          <div key={i} className="bg-coal px-6 py-10 text-center">
            <div className="font-display text-4xl md:text-5xl font-bold text-gold-gradient">
              {f.prefix}
              <span data-counter={f.value}>0</span>
              {f.suffix}
            </div>
            <p className="mt-3 text-[0.68rem] tracking-[0.22em] uppercase text-ash">
              {f.label}
            </p>
          </div>
        ))}
      </div>

      <p className="notranslate mt-6 text-center text-[0.66rem] tracking-[0.14em] text-ash">
        {a.companies}
      </p>
    </section>
  );
}
