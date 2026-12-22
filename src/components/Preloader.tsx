"use client";
import { useEffect, useRef } from "react";

// Every fresh load of the home page: a counter runs to 100 while the name rises in, then the paper lifts
// away like a page. "Skip" ends it at once. The <html class="pl"> gate is set by an inline script before
// paint, so returning visitors and reduced-motion users never see it; a CSS fallback hides it after 5s.
export default function Preloader({ name, skip }: { name: string; skip: string }) {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const done = () => {
      html.classList.remove("pl");
      window.dispatchEvent(new Event("intro:start"));
    };
    if (!html.classList.contains("pl")) { window.dispatchEvent(new Event("intro:start")); return; }
    const el = root.current!;
    let n = 0, raf = 0, finished = false;
    const t0 = performance.now();
    const finish = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      el.classList.add("is-out");
      window.setTimeout(done, 750);
    };
    const tick = () => {
      const t = Math.min(1, (performance.now() - t0) / 1700);
      const loaded = document.readyState === "complete" ? 1 : 0.85;
      n = Math.round(Math.min(t, loaded) * 100);
      if (!num.current || !bar.current) return;
      num.current.textContent = String(n).padStart(3, "0");
      bar.current!.style.transform = `scaleX(${n / 100})`;
      if (n >= 100) { window.setTimeout(finish, 200); return; }
      raf = requestAnimationFrame(tick);
    };
    el.classList.add("is-in");
    tick();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") finish(); };
    window.addEventListener("keydown", onKey);
    el.querySelector("button")!.addEventListener("click", finish);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); };
  }, []);

  return (
    <div ref={root} className="preloader" role="status" aria-label={name}>
      <div className="preloader-inner">
        <p className="preloader-name font-display">
          {name.split(" ").map((w, i) => (
            <span key={i} className="pl-word"><span style={{ transitionDelay: `${120 + i * 110}ms` }}>{w}</span></span>
          ))}
        </p>
        <div className="preloader-foot">
          <span ref={num} className="preloader-num font-display">000</span>
          <button type="button" className="preloader-skip">{skip}</button>
        </div>
        <div className="preloader-bar"><div ref={bar} /></div>
      </div>
    </div>
  );
}
