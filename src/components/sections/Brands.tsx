"use client";

import Image from "next/image";
import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function Brands() {
  const { dict } = useLang();
  const b = dict.brands;

  const brands = [
    {
      key: "xpress",
      data: b.xpress,
      img: "/images/brand-express-counter.webp",
      logo: "/images/logo-express.png",
      imgAlt: "Banafee Xpress outlet counter",
    },
    {
      key: "mart",
      data: b.mart,
      img: "/images/brand-mart-render.webp",
      logo: "/images/logo-mart.png",
      imgAlt: "Banafee Mart grocery outlet",
    },
  ];

  return (
    <section id="brands" className="relative bg-coal py-24 md:py-36">
      <div className="gold-hairline absolute top-0 left-0 right-0" data-line />
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={b.eyebrow} title={b.title} center />

        <div className="grid gap-8 lg:grid-cols-2">
          {brands.map(({ key, data, img, logo, imgAlt }, i) => (
            <article
              key={key}
              className="card-lux overflow-hidden"
              data-reveal={i === 0 ? "left" : "right"}
            >
              <div className="img-grade relative aspect-[16/9]">
                <Image src={img} alt={imgAlt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
                <div className="absolute left-5 top-5 z-10 rounded-full bg-ink/80 p-2 backdrop-blur">
                  <Image src={logo} alt="" width={56} height={40} className="h-8 w-auto" />
                </div>
              </div>
              <div className="p-9 md:p-11">
                <h3 className="notranslate font-display text-3xl font-semibold text-bone">
                  {data.name}
                </h3>
                <p className="mt-2 text-[0.72rem] tracking-[0.3em] uppercase text-gold">
                  {data.tag}
                </p>
                <p className="mt-6 text-sm leading-[1.85] text-mist">{data.desc}</p>
                <ul className="mt-7 space-y-3">
                  {data.points.map((pt, j) => (
                    <li key={j} className="flex items-start gap-3 text-sm text-bone">
                      <span className="mt-[0.42rem] h-px w-5 shrink-0 bg-gold" aria-hidden />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
