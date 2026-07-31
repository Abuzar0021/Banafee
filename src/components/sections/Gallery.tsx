"use client";

import Image from "next/image";
import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function Gallery() {
  const { dict } = useLang();
  const g = dict.gallery;

  return (
    <section id="gallery" className="relative bg-coal py-24 md:py-36">
      <div className="gold-hairline absolute top-0 left-0 right-0" data-line />
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={g.eyebrow} title={g.title} center />

        {/* Masonry grid. Images are unconditionally visible — no JS-gated
            reveal — so nothing can ever leave the gallery blank. The only
            motion is a pure-CSS hover zoom + caption. */}
        <div className="mt-14 columns-2 gap-4 md:columns-3 lg:columns-4 [column-fill:_balance]">
          {g.items.map((it) => (
            <figure
              key={it.img}
              className="img-grade group relative mb-4 block w-full break-inside-avoid overflow-hidden border border-gold/15"
            >
              <Image
                src={it.img}
                alt={it.label}
                width={640}
                height={480}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
              <figcaption className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-ink/95 via-ink/40 to-transparent p-4 pt-10 text-[0.72rem] uppercase tracking-[0.14em] text-bone opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                {it.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
