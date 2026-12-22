"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scalePath } from "@/lib/thread";

type T = { kicker: string; name: string; verb: string; rest: string; intro: string; status: string; skip: string; scroll: string };

// Hero, three versions to compare (?hero=1|2|3, set on <html data-hero> by an inline script before paint):
// 1 "Orbit"   – portrait at the side, name huge behind him, the copper thread wrapped once around him.
// 2 "Drawn"   – portrait centred, starts as a pencil sketch and a copper line paints it into the photo;
//               outlined echoes of the name follow the cursor; scrolling away turns him back into a sketch.
// 3 "Stage"   – pinned scroll scene: the name fills the screen, splits open, he grows out of the middle
//               from sketch to photo while the thread spirals around him, then the copy arrives.
export default function Hero({ t, locale }: { t: T; locale: "en" | "ar" }) {
  const root = useRef<HTMLElement>(null);
  const back = useRef<SVGPathElement>(null);
  const front = useRef<SVGPathElement>(null);
  // Latin names split into letters for the pointer wave (Extras.tsx); Arabic stays whole so it keeps its joins
  const letters = (s: string) => (/^[\x20-\x7E]+$/.test(s) ? [...s].map((ch, i) => <span key={i} data-ch className="inline-block will-change-transform">{ch}</span>) : s);
  const [first, ...restName] = t.name.split(" ");
  const second = restName.join(" ");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current!;
    const html = document.documentElement;
    const v = html.dataset.hero === "2" ? 2 : html.dataset.hero === "3" ? 3 : 1;
    const reduce = document.documentElement.classList.contains("calm");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const rtl = html.dir === "rtl";
    const mobile = window.innerWidth < 768;
    const staged = v === 3 && !mobile && !reduce;
    const drawn = v === 2 || (v === 3 && !staged);
    const setRev = (r: number) => el.style.setProperty("--rev", r.toFixed(4));
    setRev(v === 1 || reduce ? 1 : 0);

    // orbit around the waist; numbers are in a 100x100 box stretched over the hero
    let mx = 0, my = 0, cx = 0, cy = 0, spin = 0;
    const geom = () => {
      const ox = mobile || v > 1 ? 50 : rtl ? 26 : 74;
      const oy = mobile ? 45 : v > 1 ? 62 : 66;
      const rx = (mobile ? 30 : v > 1 ? 21 : 17) + cx * 2.5 + spin * 3, ry = (mobile ? 3 : 5.5) + cy * 1.5 + spin * 2;
      const sx = rtl ? 102 : -2;
      const d =
        `M${sx},${mobile ? 44 : 30} C${rtl ? 80 : 20},${oy - 30} ${ox + (rtl ? rx + 10 : -rx - 10)},${oy - 14} ${ox - rx},${oy} ` +
        `A${rx},${ry} 0 0 1 ${ox + rx},${oy} A${rx},${ry} 0 0 1 ${ox - rx},${oy} ` +
        `A${rx},${ry} 0 0 1 ${ox + rx * 0.2},${oy - ry} C${ox + rx},${oy - ry * 0.5} ${mobile ? 90 : ox + 4},${oy + 18} ${mobile ? 96 : ox + 2},104`;
      const r = el.getBoundingClientRect();
      const sd = scalePath(d, r.width, Math.min(r.height, window.innerHeight));
      back.current?.setAttribute("d", sd);
      front.current?.setAttribute("d", sd);
      el.querySelector("#front-half rect")?.setAttribute("y", String((oy / 100) * Math.min(r.height, window.innerHeight) - 1));
    };
    geom();
    const ro = new ResizeObserver(() => geom());
    ro.observe(el);

    const paths = [back.current, front.current];
    const ctx = gsap.context(() => {
      if (reduce) { el.classList.add("hero-in"); gsap.set(paths, { strokeDashoffset: 0 }); return; }
      gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
      const rev = { r: v === 1 ? 1 : 0 };
      const intro = () => {
        el.classList.add("hero-in");
        if (staged) { gsap.to(paths, { strokeDashoffset: 0.78, duration: 1.6, ease: "power2.out", delay: 0.4 }); return; }
        gsap.to(paths, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", delay: 0.35 });
        if (drawn) gsap.to(rev, { r: 1, duration: 2.4, ease: "power2.inOut", delay: 0.6, onUpdate: () => setRev(rev.r) });
      };
      if (html.classList.contains("pl")) window.addEventListener("intro:start", intro, { once: true });
      else intro();

      if (staged) {
        // pinned stage: the name splits, he grows out of the middle and is painted in, the thread spirals
        const st = { r: 0 };
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top top", end: "+=140%", pin: true, scrub: 0.8, anticipatePin: 1 },
        });
        tl.fromTo("[data-photo]", { scale: 0.52, yPercent: 4 }, { scale: 1, yPercent: 0, ease: "power2.inOut", duration: 1 }, 0)
          .to(st, { r: 1, ease: "none", duration: 0.75, onUpdate: () => setRev(st.r) }, 0.15)
          .to("[data-l1]", { xPercent: rtl ? 34 : -34, ease: "power2.in", duration: 0.9 }, 0.05)
          .to("[data-l2]", { xPercent: rtl ? -34 : 34, ease: "power2.in", duration: 0.9 }, 0.05)
          .to("[data-echo]", { scale: (i) => 1.25 + i * 0.22, opacity: 0, ease: "power1.in", duration: 0.8, stagger: 0.04 }, 0)
          .to(paths, { strokeDashoffset: 0, ease: "none", duration: 0.85 }, 0.1)
          .to({}, { duration: 1, onUpdate() { spin = Math.sin(this.progress() * Math.PI) * 1.4; } }, 0)
          .fromTo("[data-hero-copy]", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3 }, 0.78);
      } else {
        // parallax as the hero leaves; version 2 also fades him back into the sketch
        const st = { r: 1 };
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 } });
        tl.to("[data-l1]", { xPercent: rtl ? 10 : -10, ease: "none" }, 0)
          .to("[data-l2]", { xPercent: rtl ? -10 : 10, ease: "none" }, 0)
          .to("[data-photo]", { yPercent: 10, scale: 0.96, ease: "none" }, 0)
          .to("[data-echo]", { yPercent: (i) => -18 * (i + 1), opacity: 0, ease: "none" }, 0)
          .to("[data-hero-copy]", { yPercent: -30, opacity: 0, ease: "none" }, 0);
        if (drawn) tl.to(st, { r: 0.25, ease: "none", onStart: () => { st.r = 1; }, onUpdate: () => setRev(st.r) }, 0.15);
      }
    }, el);

    let raf = 0;
    const onMove = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
      geom();
      el.style.setProperty("--px", cx.toFixed(3)); el.style.setProperty("--py", cy.toFixed(3));
    };
    if (fine && !reduce) { window.addEventListener("pointermove", onMove, { passive: true }); loop(); }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("pointermove", onMove); ctx.revert(); };
  }, []);

  const svgCls = "pointer-events-none absolute inset-x-0 top-0 h-[100svh] w-full overflow-visible";
  const alt = locale === "ar" ? "محمد الشامي" : "Mhamad Alshame";
  return (
    <div>
    <section ref={root} className="hero relative isolate min-h-[100svh] overflow-hidden" aria-labelledby="hero-name">
      {/* outlined echoes of the name (versions 2 and 3) */}
      <div aria-hidden className="hero-echoes hero-name pointer-events-none absolute inset-x-0 top-[13svh] z-0 select-none text-center font-display font-extrabold leading-[.82] md:top-[16svh]">
        {[0, 1, 2].map((i) => (
          <div key={i} data-echo className="hero-echo absolute inset-x-0 top-0" style={{ ["--k" as string]: (i + 1) * 16 }}>
            <span className="block">{first}</span>
            <span className="block">{second}</span>
          </div>
        ))}
      </div>

      {/* giant name */}
      <h1 id="hero-name" className="hero-name pointer-events-none absolute inset-x-0 top-[13svh] z-0 select-none text-center font-display font-extrabold leading-[.82] md:top-[16svh]">
        <span data-l1 className="hero-line block"><span>{letters(first)}</span></span>
        <span data-l2 className="hero-line hero-outline block"><span>{letters(second)}</span></span>
      </h1>

      <svg className={`${svgCls} z-[1]`} aria-hidden>
        <path ref={back} pathLength={1} fill="none" stroke="#9a4f22" strokeWidth="2" strokeLinecap="round" />
      </svg>

      <div className="hero-photo absolute bottom-[37svh] z-[2] h-[40svh] w-[min(70vw,360px)] start-1/2 -translate-x-1/2 rtl:translate-x-1/2 md:bottom-0 md:h-[86svh] md:w-[min(40vw,560px)] md:start-auto md:end-[5vw] md:translate-x-0 rtl:md:translate-x-0">
        <div data-photo className="absolute inset-0 origin-bottom" style={{ translate: "calc(var(--px, 0) * -14px) calc(var(--py, 0) * -8px)" }}>
          <Image src="/img/me/hero-sketch.webp" alt="" aria-hidden fill sizes="(min-width: 768px) 40vw, 70vw" className="hero-sketch object-contain object-bottom" />
          <div className="hero-final absolute inset-0">
            <Image src="/img/me/hero.webp" alt={alt} fill priority sizes="(min-width: 768px) 40vw, 70vw" className="object-contain object-bottom" />
          </div>
          <span aria-hidden className="hero-revline" />
        </div>
      </div>

      <svg className={`${svgCls} z-[3]`} aria-hidden>
        <defs>
          <mask id="front-half" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000">
            <rect x="-5000" y="0" width="10000" height="5000" fill="white" />
          </mask>
        </defs>
        <path ref={front} pathLength={1} mask="url(#front-half)" fill="none" stroke="#9a4f22" strokeWidth="2.2" strokeLinecap="round" />
      </svg>

      {/* first stop of the travelling phone (drawn by PhoneStage) */}
      <div aria-hidden className="hero-phone" data-phone="hero" data-phone-s=".46" data-phone-sm=".25" data-phone-r="4,-26,7"
        data-phone-t1={t.name} data-phone-t2={locale === "ar" ? "مصمم منتجات وواجهات" : "Product & UI/UX designer"} />

      {/* copy */}
      <div data-hero-copy className="hero-copy relative z-[4] mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-end px-5 pb-10 md:px-10 md:pb-14">
        <div className="max-w-[440px]">
          <p className="kicker">{t.kicker}</p>
          <p className="mt-4 text-[clamp(26px,2.6vw,40px)] leading-[1.05]">
            <span className="font-serif italic text-copper">{t.verb}</span>{" "}
            <span className="font-display font-bold tracking-[-.02em]">{t.rest}</span>
          </p>
          <p className="mt-4 hidden text-[16px] leading-relaxed text-ink-2 md:block">{t.intro}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/80 px-4 py-2 text-[13px]">
              <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#5c8a4a] opacity-60 motion-reduce:hidden" /><span className="relative inline-flex size-2 rounded-full bg-[#5c8a4a]" /></span>
              {t.status}
            </span>
            <a href="#index" data-magnetic className="rounded-full bg-ink px-4 py-2 text-[13px] text-paper transition-colors hover:bg-copper">{t.skip}</a>
          </div>
        </div>
        <p className="kicker absolute bottom-10 end-5 hidden md:end-10 md:block">{t.scroll} ↓</p>
      </div>
    </section>
    </div>
  );
}
