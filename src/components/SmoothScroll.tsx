"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    (window as unknown as { __st: typeof ScrollTrigger }).__st = ScrollTrigger; // for tools/stress.mjs
    if (document.documentElement.classList.contains("calm")) return;
    const lenis = new Lenis({ lerp: 0.12, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // Safety net: whenever the page height changes (late images, fonts, a section swapping its
    // version), re-measure every scroll trigger so pinned sections never start at a stale spot.
    let last = 0, t = 0;
    const onRefresh = () => { last = document.documentElement.scrollHeight; };
    ScrollTrigger.addEventListener("refresh", onRefresh);
    const ro = new ResizeObserver(() => {
      if (Math.abs(document.documentElement.scrollHeight - last) < 2) return;
      window.clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    });
    ro.observe(document.body);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      ro.disconnect(); window.clearTimeout(t);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
