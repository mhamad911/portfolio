"use client";
import { useEffect, useRef } from "react";
import { Link } from "next-view-transitions";
import type { Project } from "@/data/projects";
import { TYPE_LABELS } from "@/data/projects";
import ProjectArt from "./ProjectArt";

// A row of cards that bends into a gentle arc as you drag it, with a ring that fills as you go.
// Nothing moves unless the visitor scrolls it.
export default function RingCarousel({ items, locale, title, hint }: { items: Project[]; locale: "en" | "ar"; title: string; hint: string }) {
  const track = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const el = track.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const box = el.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      el.querySelectorAll<HTMLElement>("[data-card]").forEach((c) => {
        const r = c.getBoundingClientRect();
        const d = (r.left + r.width / 2 - mid) / box.width; // -0.5 … 0.5
        if (!reduce) c.style.transform = `translateY(${Math.pow(d, 2) * 120}px) rotate(${d * 10}deg)`;
      });
      const max = el.scrollWidth - el.clientWidth;
      const prog = max > 0 ? Math.abs(el.scrollLeft) / max : 0;
      const C = 2 * Math.PI * 18;
      ring.current?.setAttribute("stroke-dasharray", `${C}`);
      ring.current?.setAttribute("stroke-dashoffset", `${C * (1 - prog)}`);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    el.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);

    // drag to scroll with a mouse
    let down = false, sx = 0, sl = 0, moved = false;
    const pd = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; };
    const pm = (e: PointerEvent) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; el.scrollLeft = sl - dx; };
    const pu = () => { down = false; };
    const click = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); } };
    el.addEventListener("pointerdown", pd); window.addEventListener("pointermove", pm); window.addEventListener("pointerup", pu);
    el.addEventListener("click", click, true);
    return () => {
      el.removeEventListener("scroll", on); window.removeEventListener("resize", on);
      el.removeEventListener("pointerdown", pd); window.removeEventListener("pointermove", pm); window.removeEventListener("pointerup", pu);
      el.removeEventListener("click", click, true);
    };
  }, []);

  return (
    <section aria-labelledby="ring-title" className="relative py-24">
      <div className="mx-auto flex max-w-[1400px] items-end justify-between px-5 md:px-10">
        <h2 id="ring-title" className="font-display text-[clamp(32px,4vw,56px)] font-extrabold leading-none tracking-[-.03em]">{title}</h2>
        <div className="flex items-center gap-3 text-[13px] text-muted">
          <span className="hidden sm:inline">{hint}</span>
          <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden className="-rotate-90">
            <circle cx="22" cy="22" r="18" fill="none" stroke="#dccdb9" strokeWidth="2" />
            <circle ref={ring} cx="22" cy="22" r="18" fill="none" stroke="#9a4f22" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <div ref={track} className="no-scrollbar mt-10 flex cursor-grab snap-x gap-6 overflow-x-auto px-5 pb-32 pt-4 active:cursor-grabbing md:px-10" tabIndex={0} aria-label={title}>
        {items.map((p) => (
          <Link key={p.slug} href={`/${locale}/work/${p.slug}`} data-card draggable={false}
            className="group relative w-[68vw] shrink-0 snap-center transition-transform duration-300 ease-out sm:w-[300px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] ring-1 ring-ink/5" style={{ viewTransitionName: `cover-${p.slug}` }}>
              <ProjectArt p={p} sizes="300px" locale={locale} />
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-3">
              <span className="font-display text-[20px] font-bold">{locale === "ar" && p.titleAr ? p.titleAr : p.title}</span>
              <span className="text-[12px] text-muted">{TYPE_LABELS[p.type][locale]}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
