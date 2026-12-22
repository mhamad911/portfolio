"use client";
import { useEffect, useRef } from "react";

// A small ink dot with a copper ring that trails it. Over a project the ring grows and shows a label
// ([data-cursor="View"]); [data-magnetic] elements lean toward the pointer. Mouse only.
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = document.documentElement.classList.contains("calm");
    if (!fine) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0, big = 0, bigT = 0, shown = false;
    let mag: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; rx = x; ry = y; dot.current!.style.opacity = ring.current!.style.opacity = "1"; }
      hover(e.target as HTMLElement | null);
    };
    // what is under the pointer; also re-checked from the frame loop, so the label clears when the page
    // changes or scrolls underneath a still mouse
    const hover = (t: HTMLElement | null) => {
      const c = t?.closest<HTMLElement>("[data-cursor]");
      const link = t?.closest("a,button,select,label,[role=button]");
      bigT = c ? 1 : link ? 0.35 : 0;
      if (label.current) label.current.textContent = c?.dataset.cursor ?? "";
      const m = t?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (m !== mag) { if (mag) mag.style.transform = ""; mag = m; }
      if (mag && !reduce) {
        const r = mag.getBoundingClientRect();
        mag.style.transform = `translate(${(x - r.left - r.width / 2) * 0.25}px, ${(y - r.top - r.height / 2) * 0.3}px)`;
      }
    };
    const onLeave = () => { shown = false; dot.current!.style.opacity = ring.current!.style.opacity = "0"; };
    const onDown = () => ring.current!.classList.add("is-down");
    const onUp = () => ring.current!.classList.remove("is-down");

    let tick = 0;
    const loop = () => {
      if (!dot.current || !ring.current || !label.current) return; // unmounted (language switch)
      raf = requestAnimationFrame(loop);
      if (shown && ++tick % 8 === 0) hover(document.elementFromPoint(x, y) as HTMLElement | null);
      const k = reduce ? 1 : 0.18;
      rx += (x - rx) * k; ry += (y - ry) * k; big += (bigT - big) * 0.15;
      dot.current!.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${1 - big})`;
      const s = 1 + big * 1.9;
      ring.current!.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${s})`;
      label.current!.style.opacity = big > 0.8 ? "1" : "0";
    };
    loop();
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div aria-hidden className="cursor-layer pointer-events-none fixed inset-0 z-[100]">
      <div ref={ring} className="cursor-ring">
        <span ref={label} className="cursor-label" />
      </div>
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
