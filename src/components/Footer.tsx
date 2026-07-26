"use client";

import Link from "next/link";
import Image from "next/image";
import { useLang } from "./LanguageProvider";
import Wordmark from "./Wordmark";

export default function Footer() {
  const { dict } = useLang();
  const year = new Date().getFullYear();
  const waHref = `https://wa.me/${dict.contact.whatsapp.replace(/\D/g, "")}`;
  const emailHref = `mailto:${dict.contact.email}`;

  return (
    <footer className="relative border-t border-gold/15 bg-coal">
      <div className="gold-hairline absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-7xl px-5 md:px-8 py-16 grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark />
          <p className="mt-5 text-sm text-mist max-w-sm leading-relaxed">
            {dict.footer.tagline}
          </p>
          <div className="mt-6 flex items-center gap-4">
            <Image src="/images/logo-express.png" alt="Banafee Xpress logo" width={72} height={48} className="h-10 w-auto opacity-80" />
            <Image src="/images/logo-mart.png" alt="Banafee Mart logo" width={60} height={58} className="h-10 w-auto opacity-80" />
          </div>
        </div>

        <div>
          <h3 className="eyebrow mb-5">{dict.footer.explore}</h3>
          <ul className="space-y-3 text-sm">
            {[
              { href: "/#about", label: dict.nav.about },
              { href: "/#heritage", label: dict.nav.heritage },
              { href: "/#expansion", label: dict.nav.expansion },
              { href: "/blog", label: dict.nav.news },
              { href: "/#contact", label: dict.nav.contact },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-mist hover:text-gold transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="eyebrow mb-5">{dict.contact.eyebrow}</h3>
          <ul className="space-y-3 text-sm text-mist">
            <li>{dict.contact.address}</li>
            <li>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold transition-colors"
              >
                {dict.contact.whatsapp}
              </a>
            </li>
            <li>
              <a href={emailHref} className="hover:text-gold transition-colors">
                {dict.contact.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gold/10">
        <div className="mx-auto max-w-7xl px-5 md:px-8 py-6 flex flex-col md:flex-row gap-2 items-center justify-between text-[0.7rem] text-ash">
          <p className="notranslate">{dict.footer.legal}</p>
          <p>
            © {year} Banafee. {dict.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
