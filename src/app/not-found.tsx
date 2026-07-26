import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ink px-5 text-center">
      <p className="text-[0.7rem] tracking-[0.4em] uppercase text-gold">Error 404</p>
      <h1 className="font-display mt-6 text-6xl font-bold text-gold-gradient md:text-8xl">
        Lost the trail
      </h1>
      <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-mist">
        The page you are looking for has moved, closed, or never existed. Let us
        guide you back to where quality meets trust.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <Link href="/" className="btn-gold">
          Back to home
        </Link>
        <Link href="/blog" className="btn-ghost">
          Read our stories
        </Link>
      </div>
    </main>
  );
}
