"use client";
import { useEffect, useRef } from "react";

// Pencil-drawn flowers on the paper. Near the mouse they bloom: the graphite sketch fades into its
// coloured paper-cut twin and the stem sways a little. Static drawing on touch and with reduced motion.
const SPECIES = ["rose", "daisy", "poppy", "jasmine"] as const;
type F = { x: number; y: number; h: number; sp: number; flip: boolean; tilt: number; b: number; phase: number };

function rand(seed: number) {
  const x = Math.sin(seed * 999.13) * 43758.5453;
  return x - Math.floor(x);
}

export default function Flowers() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !fine;
    let w = 0, h = 0, dpr = 1, raf = 0, last = performance.now(), idle = 0;
    let mx = -9999, my = -9999, active = false;
    let flowers: F[] = [];
    const sketch: HTMLImageElement[] = [], color: HTMLImageElement[] = [];

    const load = (src: string) => new Promise<HTMLImageElement>((res) => { const i = new Image(); i.decoding = "async"; i.onload = () => res(i); i.onerror = () => res(i); i.src = src; });

    const layout = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = w < 700 ? 5 : 11;
      flowers = Array.from({ length: n }, (_, i) => {
        const r = (k: number) => rand(i * 7.31 + k);
        // keep them at the edges so they never sit under reading text
        const left = i % 2 === 0;
        const x = (left ? 0.005 + r(2) * 0.09 : 0.905 + r(2) * 0.09) * w;
        return { x, y: (0.16 + (i / n) * 0.8 + r(4) * 0.06) * h, h: (w < 700 ? 64 : 88) + r(5) * 46, sp: i % 4, flip: r(6) > 0.5, tilt: (r(7) - 0.5) * 0.25, b: 0, phase: r(8) * 6.28 };
      });
    };

    const drawFlower = (f: F, t: number) => {
      const s = sketch[f.sp], c = color[f.sp];
      if (!s?.naturalWidth) return;
      const H = f.h * (1 + f.b * 0.06), W = (s.naturalWidth / s.naturalHeight) * H;
      const sway = f.b * Math.sin(t * 2.2 + f.phase) * 0.05;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.tilt + sway);
      if (f.flip) ctx.scale(-1, 1);
      // anchored at the bottom of the stem
      ctx.globalAlpha = 0.62 - f.b * 0.47;
      ctx.drawImage(s, -W / 2, -H, W, H);
      if (f.b > 0.01 && c?.naturalWidth) {
        const cw = (c.naturalWidth / c.naturalHeight) * H;
        ctx.globalAlpha = f.b * 0.92;
        ctx.drawImage(c, -cw / 2, -H, cw, H);
      }
      ctx.restore();
    };

    const render = (t = 0) => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flowers) drawFlower(f, t);
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      let moving = false;
      for (const f of flowers) {
        const d = Math.hypot(f.x - mx, f.y - f.h * 0.6 - my);
        const target = d < 190 ? 1 - d / 190 : 0;
        const k = target > f.b ? 5 : 0.6; // bloom fast, fade back slowly
        f.b += (target - f.b) * Math.min(1, k * dt);
        if (Math.abs(target - f.b) > 0.003 || f.b > 0.003) moving = true;
      }
      render(now / 1000);
      if (moving || active) raf = requestAnimationFrame(loop); else raf = 0;
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX; my = e.clientY; active = true; kick();
      window.clearTimeout(idle); idle = window.setTimeout(() => (active = false), 150);
    };
    const onResize = () => { layout(); render(); };

    let alive = true;
    layout();
    Promise.all(SPECIES.map((n) => load(`/img/flowers/${n}-sketch.webp`))).then((imgs) => {
      if (!alive) return;
      sketch.push(...imgs); render();
      // the coloured twins are only needed once someone moves a mouse
      if (!still) Promise.all(SPECIES.map((n) => load(`/img/flowers/${n}-color.webp`))).then((c) => color.push(...c));
    });
    window.addEventListener("resize", onResize);
    if (!still) window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      alive = false;
      cancelAnimationFrame(raf); window.clearTimeout(idle);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
