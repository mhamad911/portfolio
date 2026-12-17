"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type Board = { src: string; w: number; h: number; caption: string };

// Case-study screens on one long horizontal strip. Desktop: the section pins and scrolling moves the
// strip sideways (each board leans in slightly as it passes the centre). Phones: a plain vertical list.
export default function CaseStrip({ boards, title }: { boards: Board[]; title: string }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const rtl = document.documentElement.dir === "rtl";
      const tr = track.current!;
      const dist = () => tr.scrollWidth - window.innerWidth + 80;
      const figs = [...tr.querySelectorAll<HTMLElement>("figure")];
      const tw = gsap.to(tr, {
        x: () => (rtl ? dist() : -dist()), ease: "none",
        scrollTrigger: {
          trigger: root.current, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.7, invalidateOnRefresh: true,
          onUpdate: () => {
            const mid = window.innerWidth / 2;
            figs.forEach((f) => {
              const r = f.getBoundingClientRect();
              const d = (r.left + r.width / 2 - mid) / window.innerWidth;
              f.style.transform = `rotate(${d * 4}deg) translateY(${Math.abs(d) * 40}px)`;
            });
          },
        },
      });
      return () => tw.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <div>
    <section ref={root} className="case-strip relative mx-[calc(50%-50vw)] mt-28 overflow-hidden md:flex md:h-[100svh] md:flex-col md:justify-center">
      <h2 className="kicker mx-auto w-full max-w-[1400px] px-5 md:px-10">{title} <span className="text-copper">({boards.length})</span></h2>
      <div ref={track} className="mt-8 grid gap-8 px-5 md:flex md:w-max md:items-center md:gap-14 md:px-10">
        {boards.map((b, i) => (
          <figure key={b.src} className="shrink-0 md:w-auto" style={{ transition: "transform .2s linear" }}>
            <div className="overflow-hidden rounded-[18px] shadow-[0_30px_60px_-30px_rgba(60,30,10,.4)] ring-1 ring-ink/5 md:h-[64svh]" style={{ aspectRatio: `${b.w} / ${b.h}` }}>
              <Image src={b.src} alt={b.caption} width={b.w} height={b.h} sizes="(min-width: 900px) 50vw, 92vw" loading={i < 2 ? "eager" : "lazy"} className="h-full w-full object-cover" />
            </div>
            <figcaption className="mt-3 max-w-[46ch] text-[14px] text-muted"><span className="me-2 font-mono text-copper">{String(i + 1).padStart(2, "0")}</span>{b.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
    </div>
  );
}
