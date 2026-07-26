"use client";

import Link from "next/link";
import Image from "next/image";
import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";
import type { PostMeta } from "@/lib/posts";

export default function NewsTeaser({ posts }: { posts: PostMeta[] }) {
  const { dict } = useLang();
  const n = dict.news;

  return (
    <section id="news" className="relative bg-coal py-24 md:py-36">
      <div className="gold-hairline absolute top-0 left-0 right-0" data-line />
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={n.eyebrow} title={n.title} />

        {posts.length === 0 ? (
          <p className="text-mist">{n.empty}</p>
        ) : (
          <div className="grid gap-8 md:grid-cols-3" data-reveal-group>
            {posts.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="card-lux group block overflow-hidden">
                {p.cover && (
                  <div className="img-grade relative aspect-[16/10]">
                    <Image
                      src={p.cover}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-7">
                  <time className="text-[0.66rem] tracking-[0.24em] uppercase text-ash" dateTime={p.date}>
                    {new Date(p.date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                  <h3 className="font-display mt-3 text-xl leading-snug text-bone transition-colors group-hover:text-gold-bright">
                    {p.title}
                  </h3>
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-mist">{p.excerpt}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-[0.7rem] tracking-[0.24em] uppercase text-gold">
                    {n.readMore} <span aria-hidden>→</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-12 text-center" data-reveal>
          <Link href="/blog" className="btn-ghost">
            {n.all}
          </Link>
        </div>
      </div>
    </section>
  );
}
