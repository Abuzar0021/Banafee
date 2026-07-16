"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/**
 * Global motion engine: Lenis smooth scrolling synced with GSAP ScrollTrigger,
 * plus declarative data-attribute animations:
 *
 *  data-reveal            — fade/rise in when scrolled into view
 *  data-reveal="left|right|scale" — directional variants
 *  data-reveal-group      — stagger direct children
 *  data-parallax="0.2"    — vertical parallax factor
 *  data-counter="100"     — count up number (supports data-decimals)
 *  data-line              — gold hairline grows in
 */
export default function Effects() {
  const pathname = usePathname();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let lenis: Lenis | null = null;
    let rafCb: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      rafCb = (time: number) => lenis!.raf(time * 1000);
      gsap.ticker.add(rafCb);
      gsap.ticker.lagSmoothing(0);

      // Anchor navigation through Lenis
      const onClick = (e: MouseEvent) => {
        const a = (e.target as HTMLElement).closest<HTMLAnchorElement>(
          'a[href^="#"], a[href^="/#"]'
        );
        if (!a) return;
        const hash = a.getAttribute("href")!.replace(/^\//, "");
        if (window.location.pathname !== "/" && a.getAttribute("href")!.startsWith("/#"))
          return; // let Next route to home first
        const target = document.querySelector(hash);
        if (target) {
          e.preventDefault();
          lenis!.scrollTo(target as HTMLElement, { offset: -70 });
        }
      };
      document.addEventListener("click", onClick);
      (lenis as unknown as { _clickHandler?: (e: MouseEvent) => void })._clickHandler = onClick;
    }

    const ctx = gsap.context(() => {
      if (prefersReduced) return;

      // --- reveals ---
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        const mode = el.dataset.reveal;
        const from: gsap.TweenVars = { autoAlpha: 0, y: 48 };
        if (mode === "left") Object.assign(from, { y: 0, x: -56 });
        if (mode === "right") Object.assign(from, { y: 0, x: 56 });
        if (mode === "scale") Object.assign(from, { y: 0, scale: 0.92 });
        gsap.from(el, {
          ...from,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
      });

      document
        .querySelectorAll<HTMLElement>("[data-reveal-group]")
        .forEach((el) => {
          gsap.from(el.children, {
            autoAlpha: 0,
            y: 40,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: { trigger: el, start: "top 86%" },
          });
        });

      // --- parallax ---
      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || "0.2");
        gsap.to(el, {
          yPercent: speed * 100,
          ease: "none",
          scrollTrigger: {
            trigger: el.parentElement || el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // --- counters ---
      document.querySelectorAll<HTMLElement>("[data-counter]").forEach((el) => {
        const target = parseFloat(el.dataset.counter || "0");
        const decimals = parseInt(el.dataset.decimals || "0", 10);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 2,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%" },
          onUpdate: () => {
            el.textContent = obj.v.toFixed(decimals);
          },
        });
      });

      // --- gold hairlines ---
      document.querySelectorAll<HTMLElement>("[data-line]").forEach((el) => {
        gsap.from(el, {
          scaleX: 0,
          duration: 1.4,
          ease: "power3.inOut",
          scrollTrigger: { trigger: el, start: "top 92%" },
        });
      });
    });

    // Gold glow follows the pointer on luxury cards
    const onCardMove = (e: MouseEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>(".card-lux");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("mousemove", onCardMove, { passive: true });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      document.removeEventListener("mousemove", onCardMove);
      window.removeEventListener("load", onLoad);
      ctx.revert();
      ScrollTrigger.getAll().forEach((st) => st.kill());
      if (lenis) {
        const handler = (
          lenis as unknown as { _clickHandler?: (e: MouseEvent) => void }
        )._clickHandler;
        if (handler) document.removeEventListener("click", handler);
        if (rafCb) gsap.ticker.remove(rafCb);
        lenis.destroy();
      }
    };
  }, [pathname]);

  return null;
}
