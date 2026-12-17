"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scalePath } from "@/lib/thread";

type T = { kicker: string; name: string; verb: string; rest: string; intro: string; status: string; skip: string; scroll: string };

// Hero: the name set huge behind the cut-out portrait, and the copper thread wrapped around him once
// (back half behind the photo, front half over it) before it runs down into the work.
export default function Hero({ t, locale }: { t: T; locale: "en" | "ar" }) {
  const root = useRef<HTMLElement>(null);
  const back = useRef<SVGPathElement>(null);
  const front = useRef<SVGPathElement>(null);
  const [first, ...restName] = t.name.split(" ");
  const second = restName.join(" ");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const rtl = document.documentElement.dir === "rtl";
    const mobile = window.innerWidth < 768;

    // orbit around the waist; numbers are in a 100x100 box stretched over the hero
    let mx = 0, my = 0, cx = 0, cy = 0;
    const geom = () => {
      const ox = mobile ? 50 : rtl ? 26 : 74;
      const oy = mobile ? 45 : 66;
      const rx = (mobile ? 30 : 17) + cx * 2.5, ry = (mobile ? 3 : 5.5) + cy * 1.5;
      const sx = rtl ? 102 : -2;
      const d =
        `M${sx},${mobile ? 44 : 30} C${rtl ? 80 : 20},${oy - 30} ${ox + (rtl ? rx + 10 : -rx - 10)},${oy - 14} ${ox - rx},${oy} ` +
        `A${rx},${ry} 0 0 1 ${ox + rx},${oy} A${rx},${ry} 0 0 1 ${ox - rx},${oy} ` +
        `A${rx},${ry} 0 0 1 ${ox + rx * 0.2},${oy - ry} C${ox + rx},${oy - ry * 0.5} ${mobile ? 90 : ox + 4},${oy + 18} ${mobile ? 96 : ox + 2},104`;
      const r = el.getBoundingClientRect();
      const sd = scalePath(d, r.width, r.height);
      back.current!.setAttribute("d", sd);
      front.current!.setAttribute("d", sd);
      const mk = el.querySelector("#front-half rect");
      mk?.setAttribute("y", String((oy / 100) * r.height - 1));
    };
    geom();
    const ro = new ResizeObserver(() => geom());
    ro.observe(el);

    const ctx = gsap.context(() => {
      if (reduce) { el.classList.add("hero-in"); gsap.set([back.current, front.current], { strokeDashoffset: 0 }); return; }
      gsap.set([back.current, front.current], { strokeDasharray: 1, strokeDashoffset: 1 });
      const intro = () => {
        el.classList.add("hero-in");
        gsap.to([back.current, front.current], { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", delay: 0.35 });
      };
      if (document.documentElement.classList.contains("pl")) window.addEventListener("intro:start", intro, { once: true });
      else intro();

      // parallax: the two name lines slide apart, the portrait sinks a little slower than the page
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 } });
      tl.to("[data-l1]", { xPercent: rtl ? 10 : -10, ease: "none" }, 0)
        .to("[data-l2]", { xPercent: rtl ? -10 : 10, ease: "none" }, 0)
        .to("[data-photo]", { yPercent: 10, scale: 0.96, ease: "none" }, 0)
        .to("[data-hero-copy]", { yPercent: -30, opacity: 0, ease: "none" }, 0);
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

  const svgCls = "pointer-events-none absolute inset-0 size-full overflow-visible";
  return (
    <section ref={root} className="hero relative isolate min-h-[100svh] overflow-hidden" aria-labelledby="hero-name">
      {/* giant name */}
      <h1 id="hero-name" className="hero-name pointer-events-none absolute inset-x-0 top-[13svh] z-0 select-none text-center font-display font-extrabold leading-[.82] md:top-[16svh]">
        <span data-l1 className="hero-line block"><span>{first}</span></span>
        <span data-l2 className="hero-line hero-outline block"><span>{second}</span></span>
      </h1>

      <svg className={`${svgCls} z-[1]`} aria-hidden>
        <path ref={back} pathLength={1} fill="none" stroke="#9a4f22" strokeWidth="2" strokeLinecap="round" />
      </svg>

      <div className="hero-photo absolute bottom-[37svh] z-[2] h-[40svh] w-[min(70vw,360px)] start-1/2 -translate-x-1/2 rtl:translate-x-1/2 md:bottom-0 md:h-[86svh] md:w-[min(40vw,560px)] md:start-auto md:end-[5vw] md:translate-x-0 rtl:md:translate-x-0">
        <div data-photo className="absolute inset-0 origin-bottom" style={{ translate: "calc(var(--px, 0) * -14px) calc(var(--py, 0) * -8px)" }}>
          <Image src="/img/me/hero.webp" alt={locale === "ar" ? "محمد الشامي" : "Mhamad Alshame"} fill priority sizes="(min-width: 768px) 46vw, 86vw" className="object-contain object-bottom" />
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
  );
}
