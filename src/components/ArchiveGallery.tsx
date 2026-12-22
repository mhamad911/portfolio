"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { Link, useTransitionRouter } from "next-view-transitions";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export type Card = { src: string; title: string; kind: string; href: string };

// The archive at night. Desktop: the section pins, darkens the page and your scroll drives a horizontal line
// of real screens and boards across a curved, wrap-around screen (bent by GLStage: grey at the edges, colour in
// the middle, leaning and splitting with speed). Giant outlined names drift behind, a copper progress line
// runs along the bottom and the travelling phone rides it, showing the card in the middle. Clicking a card
// grows it to fill the screen before its page opens. Phones / reduced motion: a swipe row.
export default function ArchiveGallery({ cards, title, hint, locale }: { cards: Card[]; title: string; hint: string; locale: "en" | "ar" }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const rider = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const giant = useRef<HTMLDivElement>(null);
  const router = useTransitionRouter();
  const n = cards.length;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const rtl = document.documentElement.dir === "rtl";
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const el = root.current!, tr = track.current!;
      const items = [...tr.querySelectorAll<HTMLElement>("[data-card]")];
      const medias = items.map((c) => c.querySelector<HTMLElement>("[data-gl]")!);
      const caps = items.map((c) => c.querySelector<HTMLElement>(".archive-cap")!);
      const dist = () => tr.scrollWidth - window.innerWidth;
      let cur = -1;
      // Every card is placed by its distance from the middle of the screen: the middle one is big and in
      // colour, the rest shrink, sink and turn away like a wrap-around screen. When the WebGL layer is running
      // it adds the curve and the colour falloff itself, so the DOM only scales; without it the DOM does it all.
      const place = (vel: number) => {
        const gl = document.documentElement.classList.contains("has-gl");
        const mid = window.innerWidth / 2;
        items.forEach((c, i) => {
          const r = c.getBoundingClientRect();
          const d = (r.left + r.width / 2 - mid) / window.innerWidth;
          const ad = Math.min(Math.abs(d), 1.2);
          c.style.transform = `translate3d(0, ${(ad * ad * (gl ? 20 : 70)).toFixed(1)}px, 0) scale(${(1.06 - 0.2 * Math.min(ad, 1)).toFixed(3)})`;
          c.style.zIndex = String(100 - Math.round(ad * 50));
          medias[i].style.transform = gl ? "" : `perspective(1100px) rotateY(${(-d * 34).toFixed(2)}deg)`;
          medias[i].style.filter = gl ? "" : `grayscale(${Math.min(ad * 1.7, 1).toFixed(2)}) brightness(${(1 - Math.min(ad, 1) * 0.35).toFixed(2)})`;
          caps[i].style.transform = `skewX(${(vel * -8).toFixed(2)}deg)`;
        });
      };
      const tw = gsap.fromTo(tr, { x: 0 }, {
        x: () => (rtl ? dist() : -dist()), ease: "none",
        scrollTrigger: {
          trigger: el, start: "top top", end: () => "+=" + dist() * 1.1, pin: true, scrub: 0.9, invalidateOnRefresh: true, anticipatePin: 1,
          onRefresh: () => place(0),
          onUpdate: (s) => {
            if (!fill.current || !rider.current || !giant.current || !count.current) return; // left the page
            const p = s.progress;
            place(gsap.utils.clamp(-1, 1, s.getVelocity() / 2500));
            fill.current!.style.transform = `scaleX(${p})`;
            rider.current!.style.insetInlineStart = `${p * 100}%`;
            giant.current!.style.transform = `translateX(${(rtl ? 1 : -1) * p * 45}%)`;
            // the card nearest the middle of the screen
            const mid = window.innerWidth / 2;
            let best = 0, bd = 1e9;
            items.forEach((c, i) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
            if (best !== cur) {
              cur = best;
              rider.current!.dataset.phone = "img:" + cards[best].src;
              count.current!.textContent = `${String(best + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
              items.forEach((c, i) => c.classList.toggle("is-mid", i === best));
            }
          },
        },
      });
      // arrival: the title wipes up and the cards rise in a wave as the section slides in
      const intro = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", end: "top top", scrub: 0.6 } })
        .fromTo(el.querySelector("#archive-title"), { clipPath: "inset(0 0 100% 0)", yPercent: 40 }, { clipPath: "inset(0 0 0% 0)", yPercent: 0, ease: "power3.out" }, 0)
        .fromTo(tr.querySelectorAll("[data-rise]"), { yPercent: 55, rotate: rtl ? -4 : 4 }, { yPercent: 0, rotate: 0, stagger: 0.04, ease: "power3.out" }, 0);
      // settle the cards after scrolling stops so the skew eases back
      let idle = 0;
      const calm = () => { clearTimeout(idle); idle = window.setTimeout(() => place(0), 140); };
      window.addEventListener("scroll", calm, { passive: true });
      requestAnimationFrame(() => place(0));
      return () => {
        window.removeEventListener("scroll", calm); clearTimeout(idle);
        intro.scrollTrigger?.kill(); intro.kill(); tw.scrollTrigger?.kill(); tw.kill();
        items.forEach((c, i) => { c.style.transform = c.style.zIndex = ""; medias[i].style.transform = medias[i].style.filter = ""; caps[i].style.transform = ""; });
      };
    });
    return () => mm.revert();
  }, [cards, n]);

  // grow the card to fill the screen, then open its page
  const open = (e: React.MouseEvent, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const media = (e.currentTarget as HTMLElement).querySelector<HTMLElement>("[data-gl]");
    if (!media || window.innerWidth < 900 || document.documentElement.classList.contains("calm")) return;
    e.preventDefault();
    const r = media.getBoundingClientRect();
    const ov = document.createElement("div");
    ov.className = "card-reveal";
    ov.innerHTML = `<img src="${media.dataset.gl}" alt="">`;
    Object.assign(ov.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    document.body.appendChild(ov);
    gsap.to(ov, { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, borderRadius: 0, duration: 0.8, ease: "expo.inOut",
      onComplete: () => { router.push(href); gsap.to(ov, { opacity: 0, duration: 0.5, delay: 0.5, onComplete: () => ov.remove() }); } });
  };

  const names = cards.map((c) => c.title).filter((t, i, a) => a.indexOf(t) === i).join(" — ");
  return (
    <div>
      <section ref={root} data-phone-scope aria-labelledby="archive-title" className="archive relative overflow-hidden bg-[#17110d] text-paper md:h-[100svh]">
        <div ref={giant} aria-hidden className="archive-giant pointer-events-none absolute inset-x-0 top-[46%] z-0 hidden -translate-y-1/2 select-none whitespace-nowrap md:block">
          <span className="vel-skew inline-block">{names} — {names}</span>
        </div>

        <div className="relative z-[1] mx-auto flex max-w-[1400px] items-end justify-between gap-6 px-5 pt-20 md:px-10 md:pt-24">
          <div>
            <p className="kicker text-[#F2B37A]">{locale === "ar" ? "من الأرشيف" : "From the archive"}</p>
            <h2 id="archive-title" className="mt-3 font-display text-[clamp(36px,4.4vw,64px)] font-extrabold leading-none tracking-[-.03em]">{title}</h2>
          </div>
          <p className="hidden text-[13px] text-paper/60 md:block">{hint} · <span ref={count}>01 / {String(n).padStart(2, "0")}</span></p>
          {/* on phones the travelling phone rests here */}
          <div aria-hidden className="h-24 w-16 shrink-0 md:hidden" data-phone={"img:" + cards[0].src} data-phone-sm=".2" data-phone-r="0,-20,-6" />
        </div>

        <div className="relative z-[1] mt-10 overflow-x-auto pb-24 [scrollbar-width:none] md:mt-[4svh] md:overflow-visible md:pb-0">
          <div ref={track} className="flex w-max gap-5 px-5 md:gap-[3vw] md:px-[38vw]">
            {cards.map((c, i) => (
              <Link key={c.src} href={c.href} onClick={(e) => open(e, c.href)} data-card data-ink-skip="always" data-cursor={locale === "ar" ? "افتح" : "Open"}
                className="archive-card group relative block w-[62vw] shrink-0 will-change-transform md:w-[min(25vw,calc((100svh_-_330px)*0.8))]">
                <div data-rise>
                <div data-gl={c.src} data-gl-curve className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-[#2a201a]">
                  <Image src={c.src} alt={c.title} fill sizes="(min-width: 900px) 25vw, 62vw" className="object-cover object-top" />
                </div>
                <div className="archive-cap mt-4 flex items-baseline justify-between gap-3 text-[13px]">
                  <span className="font-display text-[18px] font-bold tracking-[-.01em]">{c.title}</span>
                  <span className="text-paper/50">{String(i + 1).padStart(2, "0")} · {c.kind}</span>
                </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* progress line; the phone rides the dot */}
        <div aria-hidden className="absolute inset-x-5 bottom-5 z-[1] hidden h-6 md:inset-x-10 md:block">
          <div className="absolute inset-x-0 top-3 h-px bg-paper/20" />
          <div ref={fill} className="absolute inset-x-0 top-[11px] h-[3px] origin-left bg-[#c8782a] rtl:origin-right" style={{ transform: "scaleX(0)" }} />
          {cards.map((c, i) => (
            <span key={c.src} className="absolute top-[9px] size-[9px] -translate-x-1/2 rounded-full bg-paper/40 rtl:translate-x-1/2" style={{ insetInlineStart: `${(i / (n - 1)) * 100}%` }} />
          ))}
          <div ref={rider} className="absolute bottom-0 h-[24svh] w-[6vw] -translate-x-1/2 rtl:translate-x-1/2" style={{ insetInlineStart: "0%" }}
            data-phone={"img:" + cards[0].src} data-phone-s=".24" data-phone-r="0,-12,-4" />
        </div>
      </section>
    </div>
  );
}
