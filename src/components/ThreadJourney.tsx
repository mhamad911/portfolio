"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { Link } from "next-view-transitions";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export type StationData = {
  slug: string;
  title: string;
  line: string;
  meta: string;
  href: string;
  cta: string;
  w: number;
  h: number;
};

type Props = {
  locale: "en" | "ar";
  hero: React.ReactNode;
  stations: StationData[];
  labels: { sketch: string; wire: string; final: string; station: string; title: string; note: string };
};

// One continuous copper thread runs from the hero through every station. It is drawn as you scroll;
// at each station the project goes from pencil sketch to wireframe to the final design.
export default function ThreadJourney({ locale, hero, stations, labels }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const ghost = useRef<SVGPathElement>(null);
  const head = useRef<SVGCircleElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = wrap.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rtl = document.documentElement.dir === "rtl";

    const build = () => {
      const box = root.getBoundingClientRect();
      const W = box.width, H = root.scrollHeight;
      svg.current!.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.current!.style.height = H + "px";
      const pts: [number, number][] = [];
      const start = root.querySelector<HTMLElement>("[data-thread-start]");
      if (start) {
        const r = start.getBoundingClientRect();
        pts.push([rtl ? r.right - box.left : r.left - box.left, r.bottom - box.top + 18]);
      }
      root.querySelectorAll<HTMLElement>("[data-anchor]").forEach((a) => {
        const r = a.getBoundingClientRect();
        pts.push([r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]);
      });
      const endY = H - 40;
      pts.push([W / 2, endY]);
      let d = `M${pts[0][0]},${pts[0][1]}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
        const my = (y2 - y1) * 0.55;
        d += ` C${x1},${y1 + my} ${x2},${y2 - my} ${x2},${y2}`;
      }
      path.current!.setAttribute("d", d);
      ghost.current!.setAttribute("d", d);
      return path.current!.getTotalLength();
    };

    let len = build();
    const p = path.current!;
    const setDraw = (t: number) => {
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len * (1 - t)}`;
      const pt = p.getPointAtLength(len * t);
      head.current!.setAttribute("cx", String(pt.x));
      head.current!.setAttribute("cy", String(pt.y));
    };

    const ctx = gsap.context(() => {
      if (reduce) { setDraw(1); return; }
      ScrollTrigger.create({
        trigger: root, start: "top top", end: "bottom 70%", scrub: 0.6,
        onUpdate: (s) => setDraw(Math.min(1, 0.04 + s.progress * 0.96)),
        onRefresh: () => { len = build(); },
      });
      setDraw(0.04);

      root.querySelectorAll<HTMLElement>("[data-station]").forEach((st) => {
        const wire = st.querySelector<HTMLElement>("[data-layer=wire]")!;
        const fin = st.querySelector<HTMLElement>("[data-layer=final]")!;
        const clip = (v: number) => (rtl ? `inset(0 0 0 ${(1 - v) * 100}%)` : `inset(0 ${(1 - v) * 100}% 0 0)`);
        gsap.set([wire, fin], { clipPath: clip(0) });
        ScrollTrigger.create({
          trigger: st, start: "top 70%", end: "center 35%", scrub: 0.4,
          onUpdate: (s) => {
            const a = Math.min(1, s.progress * 2), b = Math.max(0, s.progress * 2 - 1);
            wire.style.clipPath = clip(a);
            fin.style.clipPath = clip(b);
            st.dataset.stage = b > 0.5 ? "final" : a > 0.5 ? "wire" : "sketch";
          },
        });
      });
    }, root);

    const ro = new ResizeObserver(() => { len = build(); ScrollTrigger.refresh(); });
    ro.observe(root);
    return () => { ro.disconnect(); ctx.revert(); };
  }, [locale]);

  return (
    <div ref={wrap} className="relative">
      <svg ref={svg} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-[2] w-full overflow-visible" preserveAspectRatio="none">
        <path ref={ghost} fill="none" stroke="#9a4f22" strokeOpacity=".12" strokeWidth="1" strokeDasharray="2 6" />
        <path ref={path} fill="none" stroke="#9a4f22" strokeWidth="2" strokeLinecap="round" />
        <circle ref={head} r="5" fill="#9a4f22" />
      </svg>

      {hero}

      <section aria-labelledby="journey-title" className="relative mx-auto max-w-[1400px] px-5 pb-24 md:px-10">
        <header className="mb-16 grid gap-3 md:mb-28 md:grid-cols-2">
          <h2 id="journey-title" className="kicker">{labels.title}</h2>
          <p className="max-w-md text-[15px] text-ink-2 md:justify-self-end">{labels.note}</p>
        </header>

        <ol className="grid gap-28 md:gap-44">
          {stations.map((s, i) => {
            const flip = i % 2 === 1;
            return (
              <li key={s.slug} data-station data-stage="sketch" className="group/st grid items-center gap-8 md:grid-cols-12 md:gap-10">
                <div className={`relative md:col-span-6 ${flip ? "md:order-2 md:col-start-7" : ""}`}>
                  <Link href={s.href} aria-label={`${s.title}: ${s.cta}`} className="block">
                    <div className="relative overflow-hidden rounded-[22px] bg-paper-2 shadow-[0_30px_60px_-30px_rgba(60,30,10,.35)] ring-1 ring-ink/5"
                      style={{ aspectRatio: `${s.w} / ${s.h}`, viewTransitionName: `cover-${s.slug}` }}>
                      <Image src={`/img/station/${s.slug}-sketch.webp`} alt="" fill sizes="(min-width: 768px) 46vw, 92vw" className="object-cover" loading="lazy" />
                      <div data-layer="wire" className="absolute inset-0">
                        <Image src={`/img/station/${s.slug}-wire.webp`} alt="" fill sizes="(min-width: 768px) 46vw, 92vw" className="object-cover" loading="lazy" />
                      </div>
                      <div data-layer="final" className="absolute inset-0">
                        <Image src={`/img/station/${s.slug}-final.webp`} alt={s.title} fill sizes="(min-width: 768px) 46vw, 92vw" className="object-cover transition-transform duration-700 group-hover/st:scale-[1.02]" loading={i === 0 ? "eager" : "lazy"} />
                      </div>
                    </div>
                  </Link>
                  {/* the thread passes through this pin */}
                  <span data-anchor aria-hidden className={`absolute top-1/2 z-[3] grid size-6 -translate-y-1/2 place-items-center rounded-full border-2 border-copper bg-paper ${flip ? "-start-3 md:start-auto md:-end-3" : "-end-3"}`}>
                    <span className="size-2 rounded-full bg-copper" />
                  </span>
                </div>

                <div className={`md:col-span-5 ${flip ? "md:order-1 md:col-start-1" : "md:col-start-8"}`}>
                  <p className="kicker">{labels.station} {String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-3 font-display text-[clamp(32px,3.3vw,56px)] font-extrabold leading-[.95] tracking-[-.035em]">{s.title}</h3>
                  <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink-2">{s.line}</p>
                  <p className="mt-4 text-[13px] text-muted">{s.meta}</p>
                  <ol className="mt-7 flex gap-2 text-[12px]" aria-hidden>
                    {(["sketch", "wire", "final"] as const).map((k) => (
                      <li key={k} className={`stage-${k} rounded-full border border-line px-3 py-1 text-muted transition-colors`}>{labels[k]}</li>
                    ))}
                  </ol>
                  <Link href={s.href} className="mt-8 inline-flex items-center gap-2 text-[15px] font-medium text-copper">
                    <span className="link-u">{s.cta}</span> <span aria-hidden className="rtl:-scale-x-100">→</span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
