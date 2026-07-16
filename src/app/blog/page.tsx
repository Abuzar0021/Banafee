import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllPosts } from "@/lib/posts";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "News & Stories",
  description:
    "The latest news, openings and stories from Banafee — Banafee Xpress and Banafee Mart.",
  alternates: { canonical: "/blog" },
};

export default async function BlogIndex() {
  const posts = await getAllPosts();

  return (
    <div className="mx-auto max-w-7xl px-5 md:px-8 pt-36 pb-24 min-h-screen">
      <span className="eyebrow">News & Stories</span>
      <h1 className="font-display mt-5 text-4xl md:text-6xl font-semibold text-bone">
        The latest from Banafee.
      </h1>
      <div className="gold-hairline mt-10 mb-14" />

      {posts.length === 0 ? (
        <p className="text-mist">Stories coming soon.</p>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="card-lux group block overflow-hidden">
              {p.cover && (
                <div className="img-grade relative aspect-[16/10]">
                  <Image
                    src={p.cover}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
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
                <h2 className="font-display mt-3 text-xl leading-snug text-bone transition-colors group-hover:text-gold-bright">
                  {p.title}
                </h2>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-mist">{p.excerpt}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-[0.7rem] tracking-[0.24em] uppercase text-gold">
                  Read story <span aria-hidden>→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
