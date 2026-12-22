"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Small, cheap interactions. Nothing here runs a loop on its own: each effect wakes up on an
// event (a label entering the screen, the pointer moving) and goes back to sleep once settled.
// Off in calm mode; pointer effects only where the pointer can hover.
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*+=";

function scramble(el: HTMLElement) {
  const node = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent!.trim()) as Text | undefined;
  if (!node) return;
  const text = node.textContent!;
  const t0 = performance.now(), dur = 520 + text.length * 14;
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / dur);
    const shown = Math.floor(k * text.length);
    node.textContent = [...text].map((c, i) => (i < shown || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
    if (k < 1) requestAnimationFrame(step); else node.textContent = text;
  };
  requestAnimationFrame(step);
}

export default function Extras() {
  const path = usePathname();
  useEffect(() => {
    const html = document.documentElement;
    if (html.classList.contains("calm") || location.search.includes("noextras")) return;
    const offs: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(t: EventTarget, ev: K | string, fn: (e: never) => void) => {
      t.addEventListener(ev, fn as EventListener, { passive: true });
      offs.push(() => t.removeEventListener(ev, fn as EventListener));
    };

    // 1. labels decode like a terminal when they first appear (Latin only: Arabic must stay joined)
    if (html.lang !== "ar") {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target); scramble(e.target as HTMLElement);
      }), { rootMargin: "0px 0px -10% 0px" });
      document.querySelectorAll<HTMLElement>(".kicker").forEach((k) => io.observe(k));
      offs.push(() => io.disconnect());
    }

    // 5. blocks build themselves like a Figma frame the first time they scroll in (CSS does the motion)
    const builds = [...document.querySelectorAll<HTMLElement>("[data-build]")];
    const bio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      bio.unobserve(e.target);
      e.target.classList.add("fb-go");
    }), { rootMargin: "0px 0px -12% 0px" });
    builds.forEach((b) => {
      if (b.querySelector(":scope > .fb-frame")) return;
      const f = document.createElement(b.tagName === "OL" || b.tagName === "UL" ? "li" : "span");
      f.className = "fb-frame"; f.setAttribute("aria-hidden", "true");
      f.innerHTML = `<i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i><b>${b.dataset.build}</b><em><svg width="16" height="18" viewBox="0 0 18 20"><path d="M1 1l15 7-6.5 2L7 18z" fill="#b8692e" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><span>Design</span></em>`;
      b.classList.add("fb");
      b.appendChild(f);
      bio.observe(b);
      offs.push(() => { f.remove(); b.classList.remove("fb", "fb-go"); });
    });
    offs.push(() => bio.disconnect());

    if (!matchMedia("(hover: hover)").matches) return () => offs.forEach((f) => f());

    // 2. magnetic pill buttons
    document.querySelectorAll<HTMLElement>("main a.rounded-full, main button.rounded-full, footer a.rounded-full, [data-magnet]").forEach((b) => {
      b.style.transition = "transform .45s cubic-bezier(.2,.9,.3,1.4)";
      on(b, "pointermove", (e: PointerEvent) => {
        const r = b.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        b.style.transition = "transform .12s linear";
        b.style.transform = `translate(${dx * 0.28}px, ${dy * 0.38}px)`;
      });
      on(b, "pointerleave", () => { b.style.transition = "transform .6s cubic-bezier(.2,.9,.3,1.4)"; b.style.transform = ""; });
      offs.push(() => { b.style.transform = ""; b.style.transition = ""; });
    });

    // 3. copper loupe over case-study boards: 2.2x of the same picture under the pointer
    const lens = document.createElement("div");
    lens.className = "loupe";
    document.body.appendChild(lens);
    offs.push(() => lens.remove());
    const Z = 2.2, R = 110;
    on(window, "wheel", () => lens.classList.remove("on"));
    document.querySelectorAll<HTMLElement>(".case-strip figure > div").forEach((f) => {
      const img = f.querySelector("img");
      if (!img) return;
      on(f, "pointerenter", () => {
        // zoom the full-size original, not the smaller copy the page shows
        const u = new URL(img.currentSrc || img.src, location.href);
        lens.style.backgroundImage = `url("${u.searchParams.get("url") || u.pathname}")`;
        lens.classList.add("on");
      });
      on(f, "pointerleave", () => lens.classList.remove("on"));
      on(f, "pointermove", (e: PointerEvent) => {
        const r = f.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        lens.style.transform = `translate3d(${e.clientX - R}px, ${e.clientY - R}px, 0)`;
        lens.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
        lens.style.backgroundPosition = `${R - x * Z}px ${R - y * Z}px`;
      });
    });

    // 4. letters of the giant name lift away from the pointer, then settle
    const chars = [...document.querySelectorAll<HTMLElement>("#hero-name [data-ch]")];
    if (chars.length) {
      const st = chars.map(() => ({ y: 0, r: 0 }));
      let mx = -9999, my = -9999, raf = 0, last = 0;
      const frame = (now: number) => {
        let moving = now - last < 700;
        chars.forEach((c, i) => {
          const b = c.getBoundingClientRect();
          const dx = mx - (b.left + b.width / 2), dy = my - (b.top + b.height / 2);
          const f = Math.exp(-(dx * dx + dy * dy) / (2 * 150 * 150));
          const ty = -f * b.height * 0.16, tr = -Math.sign(dx) * f * 9;
          st[i].y += (ty - st[i].y) * 0.16; st[i].r += (tr - st[i].r) * 0.16;
          if (Math.abs(ty - st[i].y) > 0.2) moving = true;
          c.style.transform = `translate3d(0, ${st[i].y.toFixed(2)}px, 0) rotate(${st[i].r.toFixed(2)}deg)`;
        });
        raf = moving ? requestAnimationFrame(frame) : 0;
      };
      on(window, "pointermove", (e: PointerEvent) => {
        if (window.scrollY > window.innerHeight * 1.6) return;
        mx = e.clientX; my = e.clientY; last = performance.now();
        if (!raf) raf = requestAnimationFrame(frame);
      });
      offs.push(() => { cancelAnimationFrame(raf); chars.forEach((c) => (c.style.transform = "")); });
    }

    return () => offs.forEach((f) => f());
  }, [path]);
  return null;
}
