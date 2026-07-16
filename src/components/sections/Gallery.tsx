"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function Gallery() {
  const { dict } = useLang();
  const g = dict.gallery;
  const [filter, setFilter] = useState<string>("all");
  const [lightbox, setLightbox] = useState<number | null>(null);

  const items = g.items.filter((it) => filter === "all" || it.cat === filter);

  const step = useCallback(
    (dir: 1 | -1) => {
      setLightbox((cur) =>
        cur === null ? null : (cur + dir + items.length) % items.length
      );
    },
    [items.length]
  );

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, step]);

  const filters: [string, string][] = [
    ["all", g.filters.all],
    ["ampang", g.filters.ampang],
    ["ciq", g.filters.ciq],
    ["mart", g.filters.mart],
    ["saudi", g.filters.saudi],
    ["jpo", g.filters.jpo],
  ];

  return (
    <section id="gallery" className="relative bg-coal py-24 md:py-36">
      <div className="gold-hairline absolute top-0 left-0 right-0" data-line />
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={g.eyebrow} title={g.title} center />

        <div className="mb-12 flex flex-wrap justify-center gap-2.5" data-reveal>
          {filters.map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-5 py-2.5 text-[0.7rem] tracking-[0.2em] uppercase transition-colors border ${
                filter === key
                  ? "border-gold bg-gold/10 text-gold-bright"
                  : "border-gold/20 text-mist hover:border-gold/50 hover:text-bone"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="columns-2 gap-4 md:columns-3 lg:columns-4 [column-fill:balance]">
          {items.map((it, i) => (
            <button
              key={it.img}
              onClick={() => setLightbox(i)}
              className="img-grade group relative mb-4 block w-full break-inside-avoid border border-gold/15 text-left"
              aria-label={it.label}
            >
              <Image
                src={it.img}
                alt={it.label}
                width={640}
                height={480}
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="w-full object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 z-10 translate-y-2 bg-gradient-to-t from-ink/95 to-transparent p-4 pt-10 text-[0.72rem] tracking-wide text-bone opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                {it.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* lightbox */}
      {lightbox !== null && items[lightbox] && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setLightbox(null)}>
          <button
            className="absolute right-6 top-6 z-10 p-3 text-2xl text-gold hover:text-gold-bright"
            aria-label={dict.misc.close}
          >
            ✕
          </button>
          <button
            className="absolute left-3 md:left-8 z-10 p-4 text-3xl text-gold/70 hover:text-gold"
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
            aria-label="Previous"
          >
            ‹
          </button>
          <figure className="max-h-[86vh] max-w-[90vw]" onClick={(e) => e.stopPropagation()}>
            <Image
              src={items[lightbox].img}
              alt={items[lightbox].label}
              width={1400}
              height={1000}
              className="max-h-[78vh] w-auto border border-gold/30 object-contain"
            />
            <figcaption className="mt-4 text-center text-sm text-mist">
              {items[lightbox].label}
            </figcaption>
          </figure>
          <button
            className="absolute right-3 md:right-8 z-10 p-4 text-3xl text-gold/70 hover:text-gold"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
            aria-label="Next"
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}
