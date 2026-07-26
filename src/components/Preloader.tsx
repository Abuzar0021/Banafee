"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function Preloader() {
  const [show, setShow] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sessionStorage.getItem("bnf-loaded")) {
      setShow(false);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sessionStorage.setItem("bnf-loaded", "1");
      setShow(false);
      return;
    }
    const el = rootRef.current!;
    const letters = el.querySelectorAll(".pl-letter");
    const tl = gsap.timeline({
      onComplete: () => {
        sessionStorage.setItem("bnf-loaded", "1");
        setShow(false);
      },
    });
    tl.from(letters, {
      yPercent: 110,
      autoAlpha: 0,
      duration: 0.9,
      stagger: 0.06,
      ease: "power4.out",
    })
      .from(".pl-line", { scaleX: 0, duration: 0.8, ease: "power3.inOut" }, "-=0.4")
      .from(".pl-tag", { autoAlpha: 0, y: 12, duration: 0.6 }, "-=0.35")
      .to(el, { autoAlpha: 0, duration: 0.7, ease: "power2.inOut", delay: 0.45 });
    return () => {
      tl.kill();
    };
  }, []);

  if (!show) return null;

  return (
    <div ref={rootRef} className="preloader notranslate" aria-hidden>
      <div className="overflow-hidden">
        <div className="flex">
          {"BANAFEE".split("").map((c, i) => (
            <span
              key={i}
              className="pl-letter font-display text-gold-gradient text-5xl md:text-7xl font-bold tracking-[0.12em]"
            >
              {c}
            </span>
          ))}
        </div>
      </div>
      <div className="pl-line gold-hairline w-48 md:w-72" />
      <p className="pl-tag text-[0.65rem] tracking-[0.4em] uppercase text-mist">
        Where Quality Meets Trust
      </p>
    </div>
  );
}
