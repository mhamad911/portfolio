"use client";
import { Fragment, createElement, useEffect, useRef } from "react";

// Words rise into place once when the heading first enters the screen, then stay still.
// Split by words (never letters) so Arabic keeps its joined shapes.
export default function Split({ text, as = "h2", className = "", delay = 0 }: { text: string; as?: "h1" | "h2" | "h3" | "p" | "span"; className?: string; delay?: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { el.classList.add("split-in"); io.disconnect(); } }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const words = text.split(" ");
  return createElement(
    as,
    { ref, className: `split ${className}`, "aria-label": text },
    words.map((w, i) => (
      <Fragment key={i}>
        <span aria-hidden className="split-w">
          <span style={{ transitionDelay: `${delay + i * 55}ms` }}>{w}</span>
        </span>
        {i < words.length - 1 ? " " : null}
      </Fragment>
    )),
  );
}
