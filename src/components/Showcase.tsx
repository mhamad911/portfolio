"use client";
import { deviceOf } from "@/data/projects";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { Link, useTransitionRouter } from "next-view-transitions";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scalePath } from "@/lib/thread";

export type ShowItem = {
  slug: string; title: string; line: string; meta: string; href: string; cta: string;
  w: number; h: number; boards: string[]; accent: string;
};
type Labels = { sketch: string; wire: string; final: string; open: string; title: string; note: string };

// Selected work. On desktop every project gets the whole screen and is pinned while you scroll:
// the screen is painted from pencil sketch to wireframe to final by the copper thread, the project name
// drifts past in huge outlined type, and two real boards rise beside it at their own depth.
// On phones the same story plays as a simple scroll-linked reveal, nothing pinned.
export default function Showcase({ items, labels, locale }: { items: ShowItem[]; labels: Labels; locale: "en" | "ar" }) {
  const root = useRef<HTMLDivElement>(null);
  const router = useTransitionRouter();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current!;
    const rtl = document.documentElement.dir === "rtl";
    const clip = (v: number) => (rtl ? `inset(0 0 0 ${(1 - v) * 100}%)` : `inset(0 ${(1 - v) * 100}% 0 0)`);
    const apply = (sec: HTMLElement, p: number) => {
      const media = sec.querySelector<HTMLElement>("[data-media]")!;
      media.dataset.progress = p.toFixed(3);
      const a = Math.min(1, p * 2), b = Math.max(0, p * 2 - 1);
      sec.querySelector<HTMLElement>("[data-layer=wire]")!.style.clipPath = clip(a);
      sec.querySelector<HTMLElement>("[data-layer=final]")!.style.clipPath = clip(b);
      sec.dataset.stage = b > 0.5 ? "final" : a > 0.5 ? "wire" : "sketch";
    };
    const secs = [...el.querySelectorAll<HTMLElement>("[data-show]")];
    const fit = () => secs.forEach((sec) => {
      const pth = sec.querySelector<SVGPathElement>("[data-thread]")!;
      pth.setAttribute("d", scalePath(pth.dataset.d!, sec.offsetWidth, sec.offsetHeight));
    });
    fit();
    const ro = new ResizeObserver(fit);
    secs.forEach((s) => ro.observe(s));
    const mm = gsap.matchMedia();

    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      secs.forEach((sec) => {
        apply(sec, 0);
        const thread = sec.querySelector<SVGPathElement>("[data-thread]")!;
        gsap.set(thread, { strokeDasharray: 1, strokeDashoffset: 1 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: sec, start: "top top", end: "+=170%", pin: true, scrub: 0.7, anticipatePin: 1,
            onUpdate: (s) => apply(sec, gsap.utils.clamp(0, 1, (s.progress - 0.06) / 0.58)),
            onToggle: (s) => sec.classList.toggle("is-active", s.isActive),
          },
        });
        tl.to(thread, { strokeDashoffset: 0, duration: 1 }, 0)
          .fromTo(sec.querySelector("[data-row1]"), { xPercent: rtl ? -30 : 0 }, { xPercent: rtl ? 0 : -30, duration: 1 }, 0)
          .fromTo(sec.querySelector("[data-row2]"), { xPercent: rtl ? 0 : -30 }, { xPercent: rtl ? -30 : 0, duration: 1 }, 0)
          .fromTo(sec.querySelector("[data-media-wrap]"), { yPercent: 6, scale: 0.94 }, { yPercent: -4, scale: 1, duration: 1 }, 0);
        sec.querySelectorAll<HTMLElement>("[data-board]").forEach((b, i) => {
          tl.fromTo(b, { clipPath: "inset(100% 0 0 0)", y: 140 + i * 60 }, { clipPath: "inset(0% 0 0 0)", y: -60 - i * 50, duration: 0.7 }, 0.25 + i * 0.08);
        });
      });
      // ScrollTrigger measures after images settle
      const t = window.setTimeout(() => ScrollTrigger.refresh(), 400);
      return () => window.clearTimeout(t);
    });

    mm.add("(max-width: 899px), (prefers-reduced-motion: reduce)", () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      secs.forEach((sec) => {
        if (reduce) { apply(sec, 1); return; }
        apply(sec, 0);
        ScrollTrigger.create({ trigger: sec.querySelector("[data-media]"), start: "top 85%", end: "bottom 45%", scrub: 0.4, onUpdate: (s) => apply(sec, s.progress) });
      });
    });

    return () => { ro.disconnect(); mm.revert(); };
  }, []);

  const open = (e: React.MouseEvent, href: string, slug: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const media = root.current!.querySelector<HTMLElement>(`[data-media="${slug}"]`)!;
    const sec = media.closest<HTMLElement>("[data-show]")!;
    sec.querySelector<HTMLElement>("[data-layer=wire]")!.style.clipPath = "none";
    sec.querySelector<HTMLElement>("[data-layer=final]")!.style.clipPath = "none";
    if (!media.classList.contains("gl-on")) return; // plain link
    e.preventDefault();
    media.dataset.progress = "1";
    window.dispatchEvent(new CustomEvent("gl:open", { detail: media }));
    window.setTimeout(() => router.push(href), 430);
  };

  return (
    <div ref={root} className="relative" id="work">
      {/* zoom through: the phone flies to the middle and grows until its screen is the whole page,
          showing the first project's sketch, which is exactly how the first scene starts */}
      <div data-phone-scope className="relative h-[135svh]">
        <div aria-hidden className="sticky top-0 h-[100svh]" data-phone={`project:${items[0].slug}:0`} data-phone-title={items[0].title} data-phone-fill data-phone-r="0,0,0" />
      </div>
      <header className="mx-auto grid max-w-[1400px] gap-4 px-5 pb-10 pt-28 md:grid-cols-2 md:px-10 md:pb-0 md:pt-40">
        <h2 className="kicker">{labels.title}</h2>
        <p className="max-w-md text-[15px] text-ink-2 md:justify-self-end">{labels.note}</p>
      </header>

      {items.map((s, i) => {
        const flip = i % 2 === 1;
        return (
          <section key={s.slug} data-show data-stage="sketch" aria-labelledby={`show-${s.slug}`}
            className="show relative isolate overflow-hidden md:h-[100svh]" style={{ ["--accent" as string]: s.accent, background: `color-mix(in srgb, ${s.accent} 7%, var(--color-paper))` }}>
            {/* huge outlined project name, two rows drifting apart */}
            <div aria-hidden className="vel-skew pointer-events-none absolute inset-x-0 top-1/2 z-0 hidden -translate-y-1/2 select-none md:block">
              <div data-row1 className="show-marquee">{Array(4).fill(s.title).join(" · ")}</div>
              <div data-row2 className="show-marquee show-marquee-fill">{Array(4).fill(s.title).join(" · ")}</div>
            </div>

            {/* the thread for this stretch: enters top centre, wraps the screen, leaves bottom centre */}
            <svg aria-hidden className="pointer-events-none absolute inset-0 z-[1] hidden size-full md:block">
              <path data-thread pathLength={1} fill="none" stroke="#9a4f22" strokeWidth="2" strokeLinecap="round"
                data-d={(flip !== (locale === "ar"))
                  ? "M50,-1 C52,14 84,8 86,30 S62,60 64,78 S50,88 50,101"
                  : "M50,-1 C48,14 16,8 14,30 S38,60 36,78 S50,88 50,101"} />
            </svg>

            <div className="relative z-[2] mx-auto grid h-full max-w-[1400px] items-center gap-10 px-5 py-14 md:grid-cols-12 md:px-10 md:py-0">
              <div data-media-wrap className={`relative md:col-span-5 ${flip ? "md:order-2 md:col-start-8" : "md:col-start-2"}`}>
                <div aria-hidden data-phone={`project:${s.slug}`} data-phone-title={s.title} data-phone-s={deviceOf(s.slug) === "tablet" ? ".36" : ".5"} data-phone-sm={deviceOf(s.slug) === "tablet" ? ".2" : ".3"} data-phone-device={deviceOf(s.slug)}
                  data-phone-r={flip ? "2,24,5" : "2,-24,-5"} data-phone-spin
                  className={`absolute -bottom-8 end-0 z-[2] h-[30svh] w-[24vw] md:bottom-[3%] md:h-[50svh] md:w-[12vw] ${deviceOf(s.slug) === "tablet" ? (flip ? "md:end-[10vw] md:bottom-[-6%]" : "md:end-auto md:start-[4vw] md:bottom-[-6%]") : flip ? "md:-end-[1vw]" : "md:end-auto md:-start-[6vw]"}`} />
                <Link href={s.href} onClick={(e) => open(e, s.href, s.slug)} data-cursor={labels.open} aria-label={`${s.title}: ${s.cta}`} className="relative z-[1] block">
                  <div data-media={s.slug}
                    data-gl={`/img/station/${s.slug}-final.webp`} data-gl-sketch={`/img/station/${s.slug}-sketch.webp`} data-gl-wire={`/img/station/${s.slug}-wire.webp`}
                    className="gl-media relative mx-auto max-h-[74svh] overflow-hidden rounded-[22px] bg-paper-2 shadow-[0_40px_80px_-40px_rgba(60,30,10,.45)]"
                    style={{ aspectRatio: `${s.w} / ${s.h}`, viewTransitionName: `cover-${s.slug}`, width: `min(100%, calc(74svh * ${s.w / s.h}))` }}>
                    <Image src={`/img/station/${s.slug}-sketch.webp`} alt="" fill sizes="(min-width: 900px) 40vw, 92vw" className="object-cover" />
                    <div data-layer="wire" className="absolute inset-0"><Image src={`/img/station/${s.slug}-wire.webp`} alt="" fill sizes="(min-width: 900px) 40vw, 92vw" className="object-cover" /></div>
                    <div data-layer="final" className="absolute inset-0"><Image src={`/img/station/${s.slug}-final.webp`} alt={s.title} fill sizes="(min-width: 900px) 40vw, 92vw" className="object-cover" /></div>
                  </div>
                </Link>
              </div>

              <div className={`md:col-span-4 ${flip ? "md:order-1 md:col-start-2" : "md:col-start-8"}`}>
                <p className="kicker"><span className="text-copper">{String(i + 1).padStart(2, "0")}</span> / {String(items.length).padStart(2, "0")}</p>
                <h3 id={`show-${s.slug}`} className="mt-4 font-display text-[clamp(40px,4.6vw,76px)] font-extrabold leading-[.92] tracking-[-.04em]">{s.title}</h3>
                <p className="mt-5 max-w-sm text-[17px] leading-relaxed text-ink-2">{s.line}</p>
                <p className="mt-3 text-[13px] text-muted">{s.meta}</p>
                <div className="mt-6 flex gap-2 text-[12px]" aria-hidden>
                  <span className="stage-sketch rounded-full border border-line px-3 py-1 transition-colors">{labels.sketch}</span>
                  <span className="stage-wire rounded-full border border-line px-3 py-1 transition-colors">{labels.wire}</span>
                  <span className="stage-final rounded-full border border-line px-3 py-1 transition-colors">{labels.final}</span>
                </div>
                <Link href={s.href} onClick={(e) => open(e, s.href, s.slug)} data-magnetic
                  className="mt-9 inline-flex items-center gap-3 rounded-full bg-ink px-6 py-3.5 text-[15px] text-paper transition-colors hover:bg-copper">
                  {s.cta} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
                </Link>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
