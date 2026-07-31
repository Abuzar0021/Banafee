import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { getAllPosts, getPost } from "@/lib/posts";

export const revalidate = 300;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const ogImage = post.cover || "/og.jpg";
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      images: [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [ogImage],
    },
  };
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const html = await marked.parse(post.content);
  const words = post.content.split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 220));

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.banafeemart.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    image: `${siteUrl}${post.cover || "/og.jpg"}`,
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
    author: { "@type": "Organization", name: "Banafee" },
    publisher: { "@type": "Organization", name: "Banafee" },
  };

  return (
    <article className="mx-auto max-w-3xl px-5 pt-36 pb-24 min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link
        href="/blog"
        className="text-[0.7rem] tracking-[0.24em] uppercase text-gold hover:text-gold-bright transition-colors"
      >
        ← Back to all stories
      </Link>
      <h1 className="font-display mt-6 text-3xl md:text-5xl font-semibold leading-[1.15] text-bone">
        {post.title}
      </h1>
      <div className="mt-5 flex items-center gap-4 text-[0.7rem] tracking-[0.2em] uppercase text-ash">
        <time dateTime={post.date}>
          {new Date(post.date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </time>
        <span aria-hidden>·</span>
        <span>{minutes} min read</span>
      </div>
      {post.cover && (
        <div className="img-grade mt-10 border border-gold/20">
          <Image
            src={post.cover}
            alt=""
            width={1200}
            height={700}
            className="w-full object-cover"
            priority
          />
        </div>
      )}
      <div className="prose-lux mt-10" dangerouslySetInnerHTML={{ __html: html }} />
      <div className="gold-hairline mt-16" />
      <div className="mt-8 text-center">
        <Link href="/#contact" className="btn-ghost">
          Contact Banafee
        </Link>
      </div>
    </article>
  );
}
