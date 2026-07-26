"use client";

import { useLang } from "../LanguageProvider";
import SectionHead from "../SectionHead";

export default function Contact() {
  const { dict } = useLang();
  const c = dict.contact;
  const waHref = `https://wa.me/${c.whatsapp.replace(/\D/g, "")}`;
  const emailHref = `mailto:${c.email}`;

  const cards = [
    {
      label: c.addressLabel,
      value: c.address,
      href: "https://maps.google.com/?q=Lot+9022+Jalan+Dato+Abdullah+Tahir+Taman+Abad+80300+Johor+Bahru+Johor",
      icon: (
        <path d="M12 21s-7-5.1-7-11a7 7 0 1 1 14 0c0 5.9-7 11-7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
      ),
    },
    {
      label: c.whatsappLabel,
      value: c.whatsapp,
      href: waHref,
      icon: (
        <path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
      ),
    },
    {
      label: c.emailLabel,
      value: c.email,
      href: emailHref,
      icon: (
        <>
          <rect x="3" y="5" width="18" height="14" rx="1" />
          <path d="m3 7 9 6 9-6" />
        </>
      ),
    },
  ];

  return (
    <section id="contact" className="mx-auto max-w-7xl px-5 md:px-8 py-24 md:py-36">
      <SectionHead eyebrow={c.eyebrow} title={c.title} sub={c.sub} center />

      <div className="grid gap-6 md:grid-cols-3" data-reveal-group>
        {cards.map((card, i) => (
          <a
            key={i}
            href={card.href}
            target={card.href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="card-lux flex flex-col items-center gap-4 p-10 text-center"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 text-gold">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                {card.icon}
              </svg>
            </span>
            <span className="text-[0.66rem] tracking-[0.3em] uppercase text-gold">
              {card.label}
            </span>
            <span className="notranslate text-sm leading-relaxed text-bone">{card.value}</span>
          </a>
        ))}
      </div>

      <div className="mt-14 text-center" data-reveal>
        <p className="text-[0.7rem] tracking-[0.26em] uppercase text-ash">
          {c.hoursLabel} · {c.hours}
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold"
          >
            {c.whatsappCta}
          </a>
          <a href={emailHref} className="btn-ghost">
            {c.emailLabel}
          </a>
        </div>
      </div>
    </section>
  );
}
