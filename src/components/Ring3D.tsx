"use client";
import { useEffect, useRef } from "react";
import { Link } from "next-view-transitions";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project } from "@/data/projects";
import { TYPE_LABELS } from "@/data/projects";
import ProjectArt from "./ProjectArt";
import RingCarousel from "./RingCarousel";

// More projects on a slowly turning ring. Desktop: the section pins and the ring turns only as far as you
// scroll (a bit more than half a turn), with a progress ring in the corner. Phones / reduced motion: the
// simple swipe row.
export default function Ring3D({ items, locale, title, hint }: { items: Project[]; locale: "en" | "ar"; title: string; hint: string }) {
  const root = useRef<HTMLElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const prog = useRef<SVGCircleElement>(null);
  const n = items.length;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const cards = [...ring.current!.querySelectorAll<HTMLElement>("[data-rc]")];
      const C = 2 * Math.PI * 18;
      const turn = (deg: number) => {
        ring.current!.style.transform = `translateZ(calc(var(--r) * -1)) rotateY(${deg}deg)`;
        cards.forEach((c, i) => {
          // dim the cards that face away so the front one reads clearly
          let a = ((i * 360) / n + deg) % 360; if (a < 0) a += 360; if (a > 180) a -= 360;
          const f = Math.cos((a * Math.PI) / 180);
          c.style.opacity = String(0.25 + Math.max(0, f) * 0.75);
          c.style.pointerEvents = f > 0.6 ? "auto" : "none";
        });
      };
      turn(0);
      const st = ScrollTrigger.create({
        trigger: root.current, start: "top top", end: "+=160%", pin: true, scrub: 0.8,
        onUpdate: (s) => {
          turn(-s.progress * 220);
          prog.current!.setAttribute("stroke-dasharray", `${C}`);
          prog.current!.setAttribute("stroke-dashoffset", `${C * (1 - s.progress)}`);
        },
      });
      return () => st.kill();
    });
    return () => mm.revert();
  }, [n]);

  return (
    <div>
      <section ref={root} aria-labelledby="ring3d-title" className="ring3d relative hidden h-[100svh] overflow-hidden md:block motion-reduce:!hidden">
        <div className="mx-auto flex max-w-[1400px] items-end justify-between px-10 pt-28">
          <h2 id="ring3d-title" className="font-display text-[clamp(36px,4.4vw,64px)] font-extrabold leading-none tracking-[-.03em]">{title}</h2>
          <div className="flex items-center gap-3 text-[13px] text-muted">
            <span>{hint}</span>
            <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden className="-rotate-90">
              <circle cx="22" cy="22" r="18" fill="none" stroke="#dccdb9" strokeWidth="2" />
              <circle ref={prog} cx="22" cy="22" r="18" fill="none" stroke="#9a4f22" strokeWidth="2" strokeLinecap="round" strokeDasharray="113" strokeDashoffset="113" />
            </svg>
          </div>
        </div>
        <div className="ring3d-stage">
          <div ref={ring} className="ring3d-ring" style={{ ["--n" as string]: n }}>
            {items.map((p, i) => (
              <Link key={p.slug} href={`/${locale}/work/${p.slug}`} data-rc data-cursor={locale === "ar" ? "افتح" : "Open"}
                className="ring3d-card" style={{ ["--i" as string]: i }}>
                <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] ring-1 ring-ink/10">
                  <ProjectArt p={p} sizes="260px" locale={locale} />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <span className="font-display text-[18px] font-bold">{locale === "ar" && p.titleAr ? p.titleAr : p.title}</span>
                  <span className="text-[11px] text-muted">{TYPE_LABELS[p.type][locale]}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <div className="md:hidden motion-reduce:!block">
        <RingCarousel items={items} locale={locale} title={title} hint={hint} />
      </div>
    </div>
  );
}
