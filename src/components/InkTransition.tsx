"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";

// Copper ink page transitions. Clicking any link on the site drops a copper ink blot at the exact click
// point: it spreads with a wobbling, liquid edge, a few droplets splash out and merge back in (goo filter),
// a darker ink follows it until the screen is flooded, and the name of the page you are going to appears.
// The new page loads underneath, then the ink drains away downward to reveal it.
// The overlay lives on document.body and its state on window, so it survives the layout remounting when the
// language changes (/en <-> /ar). ?calm=1 skips it.

type Ink = { svg: SVGSVGElement; busy: boolean; draining: boolean; from: string; to: string; drain: () => void };
declare global { interface Window { __ink?: Ink } }

const NS = "http://www.w3.org/2000/svg";
const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, String(attrs[k]));
  return n;
};

function build(): Ink {
  const svg = el("svg", { class: "ink-stage", "aria-hidden": "true", preserveAspectRatio: "none" });
  svg.innerHTML = `
    <defs>
      <radialGradient id="ink-cu" cx="50%" cy="50%" r="60%">
        <stop offset="0%" stop-color="#e09a52"/><stop offset="55%" stop-color="#c8782a"/><stop offset="100%" stop-color="#8f4a1c"/>
      </radialGradient>
      <filter id="ink-goo" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/>
        <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11"/>
      </filter>
      <filter id="ink-edge" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.009" numOctaves="2" seed="3" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="70" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs>
    <g filter="url(#ink-edge)"><g filter="url(#ink-goo)" class="ink-cu" fill="url(#ink-cu)"></g></g>
    <g filter="url(#ink-edge)"><g filter="url(#ink-goo)" class="ink-dk" fill="#1c130d"></g></g>
    <text class="ink-label" text-anchor="middle" dominant-baseline="middle"></text>`;
  document.body.appendChild(svg);
  const cu = svg.querySelector<SVGGElement>(".ink-cu")!;
  const dk = svg.querySelector<SVGGElement>(".ink-dk")!;
  cu.appendChild(el("circle", { r: 0 }));
  dk.appendChild(el("circle", { r: 0 }));
  for (let i = 0; i < 7; i++) cu.appendChild(el("circle", { r: 0, class: "drop" }));
  return { svg, busy: false, draining: false, from: "", to: "", drain: () => {} };
}

export default function InkTransition() {
  const router = useRouter();
  const path = usePathname();

  // the new page is on screen: drain the ink (also runs after a language switch remounts this component)
  useEffect(() => {
    const ink = window.__ink;
    if (ink?.busy && path !== ink.from) ink.drain();
  }, [path]);

  useEffect(() => {
    const html = document.documentElement;
    const ink = (window.__ink ??= build());
    const { svg } = ink;
    const cu = svg.querySelector<SVGGElement>(".ink-cu")!;
    const dk = svg.querySelector<SVGGElement>(".ink-dk")!;
    const [main, ...drops] = [...cu.querySelectorAll("circle")];
    const deep = dk.querySelector("circle")!;
    const label = svg.querySelector<SVGTextElement>(".ink-label")!;
    const disp = svg.querySelector("feDisplacementMap")!;
    const turb = svg.querySelector("feTurbulence")!;

    const flood = (x: number, y: number, text: string, go: () => void) => {
      const W = window.innerWidth, H = window.innerHeight;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      turb.setAttribute("seed", String(1 + Math.floor(Math.random() * 90)));
      const R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.25;
      [main, deep].forEach((c) => { c.setAttribute("cx", String(x)); c.setAttribute("cy", String(y)); c.setAttribute("r", "0"); });
      label.textContent = text;
      label.setAttribute("x", String(W / 2)); label.setAttribute("y", String(H / 2));
      label.style.fontSize = `${Math.min(W * 0.085, 120)}px`;
      gsap.set(label, { opacity: 0, y: 30 });
      svg.classList.add("on");
      const tl = gsap.timeline();
      tl.to(disp, { attr: { scale: 120 }, duration: 0.3, ease: "power2.out" }, 0)
        .to(main, { attr: { r: R }, duration: 0.85, ease: "power3.in" }, 0)
        .to(deep, { attr: { r: R }, duration: 0.8, ease: "power3.in" }, 0.22)
        .to(disp, { attr: { scale: 40 }, duration: 0.5 }, 0.5);
      drops.forEach((d, i) => {
        const a = (i / drops.length) * Math.PI * 2 + Math.random() * 0.8;
        const dist = 90 + Math.random() * 160;
        d.setAttribute("cx", String(x)); d.setAttribute("cy", String(y)); d.setAttribute("r", "0");
        tl.to(d, { attr: { cx: x + Math.cos(a) * dist, cy: y + Math.sin(a) * dist, r: 18 + Math.random() * 34 }, duration: 0.35, ease: "power2.out" }, 0.04 * i)
          .to(d, { attr: { cx: x, cy: y }, duration: 0.45, ease: "power2.in" }, 0.35 + 0.03 * i);
      });
      tl.to(label, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.75);
      tl.call(go, [], 0.95);
    };

    ink.drain = () => {
      if (ink.draining) return;
      ink.draining = true;
      const W = window.innerWidth, H = window.innerHeight;
      // wait a beat for the new page to paint, then let the ink run off the bottom of the screen
      gsap.timeline({ delay: 0.15, onComplete: () => { svg.classList.remove("on"); ink.busy = false; ink.draining = false; } })
        .to(label, { opacity: 0, y: -30, duration: 0.3, ease: "power2.in" }, 0)
        .to(disp, { attr: { scale: 130 }, duration: 0.4 }, 0)
        .to(deep, { attr: { cy: H * 1.9, r: H * 0.6 }, duration: 0.75, ease: "power3.inOut" }, 0.05)
        .to(main, { attr: { cy: H * 2.1, cx: W / 2, r: H * 0.55 }, duration: 0.85, ease: "power3.inOut" }, 0.18);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (html.classList.contains("calm") || ink.busy) return;
      const a = (e.target as Element)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      // links that already play their own move (zoom-through into a project, card grows to full screen)
      const skip = a.closest<HTMLElement>("[data-ink-skip]");
      if (skip && (skip.dataset.inkSkip === "always" || html.classList.contains("has-gl"))) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/api")) return;
      if (url.pathname === location.pathname) return; // same page (anchors, the logo on home)
      e.preventDefault();
      e.stopPropagation();
      ink.busy = true;
      ink.from = location.pathname;
      ink.to = url.pathname;
      const text = (a.dataset.inkLabel || a.getAttribute("aria-label") || a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 32);
      flood(e.clientX, e.clientY, text, () => {
        router.push(url.pathname + url.search + url.hash);
        // if the page doesn't change for some reason, don't leave the screen covered
        window.setTimeout(() => { if (ink.busy) ink.drain(); }, 4000);
      });
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [router]);

  return null;
}
