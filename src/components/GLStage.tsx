"use client";
import { useEffect } from "react";
import type * as THREE from "three";

// One fixed WebGL canvas that draws every [data-gl] image on the page as a plane sitting exactly over it.
// Each plane mixes three textures (pencil sketch -> wireframe -> final) with a hand-drawn wipe whose edge is a
// copper line, bulges softly under the cursor, and ripples when it opens. Loaded only on desktop with motion
// allowed; everywhere else the plain <img> layers stay visible.
const VERT = /* glsl */ `
uniform float uVel; uniform float uOpen; uniform float uCurve; uniform vec2 uRes;
varying vec2 vUv; varying float vNx;
void main(){
  vUv = uv;
  vec3 p = position;
  // a gentle bend with scroll speed, and a wave when the project opens
  p.y += sin(uv.x * 3.14159) * uVel * 0.06 * (1.0 - uCurve);
  float d = distance(uv, vec2(.5));
  p.z += sin(d * 18.0 - uOpen * 10.0) * uOpen * (1.0 - uOpen) * 0.12;
  vec4 w = modelMatrix * vec4(p, 1.0);
  // curved gallery: cards shrink and dip toward the edges like a wrap-around screen, and lean with speed
  float nx = (w.x - uRes.x * .5) / (uRes.x * .5);
  vNx = nx;
  float cy = -uRes.y * .5;
  w.y = cy + (w.y - cy) * (1.0 - .16 * nx * nx * uCurve);
  w.y -= nx * nx * uRes.y * .06 * uCurve;
  w.x += (uv.y - .5) * uVel * uRes.y * .05 * uCurve;
  w.y += sin(uv.x * 3.14159) * uVel * uRes.y * .025 * uCurve;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tA; uniform sampler2D tB; uniform sampler2D tC;
uniform vec2 uCover; uniform float uP; uniform float uHover; uniform vec2 uMouse; uniform float uOpen; uniform float uVel;
uniform float uRtl; uniform float uCurve; uniform float uAsp; uniform float uLens;
varying vec2 vUv; varying float vNx;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec2 uv = vUv;
  // bulge toward the cursor
  vec2 dm = uv - uMouse; float r = length(dm);
  uv -= dm * uHover * 0.16 * smoothstep(0.55, 0.0, r);
  // open ripple
  float d = distance(vUv, vec2(.5));
  uv += normalize(vUv - .5 + 1e-4) * sin(d * 30.0 - uOpen * 14.0) * uOpen * (1.0 - uOpen) * 0.03;
  vec2 cuv = (uv - .5) * uCover + .5;
  float rs = uVel * (0.004 + 0.014 * uCurve);
  vec4 a = texture2D(tA, cuv);
  vec4 b = texture2D(tB, cuv);
  vec4 c = vec4(texture2D(tC, cuv + vec2(rs,0)).r, texture2D(tC, cuv).g, texture2D(tC, cuv - vec2(rs,0)).b, 1.);
  // wipe position along a slightly tilted line, roughened like a pencil edge
  float x = mix(vUv.x, 1.0 - vUv.x, uRtl);
  float edge = x * 0.85 + (1.0 - vUv.y) * 0.15 + (noise(vUv * vec2(6., 40.)) - .5) * 0.05;
  float p1 = clamp(uP * 2.0, 0., 1.) * 1.2 - 0.1;
  float p2 = clamp(uP * 2.0 - 1.0, 0., 1.) * 1.2 - 0.1;
  float m1 = smoothstep(edge - .012, edge + .012, p1);
  float m2 = smoothstep(edge - .012, edge + .012, p2);
  vec4 col = mix(mix(a, b, m1), c, m2);
  // the copper thread that paints each stage
  float line = (1. - smoothstep(0.0, 0.006, abs(edge - p2))) * step(0.001, p2) * step(p2, 1.08);
  line += (1. - smoothstep(0.0, 0.004, abs(edge - p1))) * step(0.001, p1) * step(p1, 1.08) * (1. - m2) * .7;
  col.rgb = mix(col.rgb, vec3(0.604, 0.31, 0.133), clamp(line, 0., 1.));
  // x-ray lens: around the cursor you see the other end of the process
  // (the final design while it is still a sketch, the pencil sketch once it is final)
  if (uLens > 0.001) {
    vec2 q = (vUv - uMouse) * vec2(uAsp, 1.);
    float rr = length(q), R = .17 * uLens;
    float wob = (noise(vec2(atan(q.y, q.x) * 3., 0.)) - .5) * .012;
    float inL = 1. - smoothstep(R - .004 + wob, R + .004 + wob, rr);
    vec2 lu = (vUv - uMouse) * .86 + uMouse; vec2 lcuv = (lu - .5) * uCover + .5;
    vec4 other = uP > .5 ? texture2D(tA, lcuv) : texture2D(tC, lcuv);
    col = mix(col, other, inL);
    float ring = 1. - smoothstep(0., .005, abs(rr - R - wob));
    col.rgb = mix(col.rgb, vec3(0.79, 0.47, 0.16), ring * uLens);
    col.rgb *= 1. - (1. - smoothstep(R, R + .04, rr)) * (1. - inL) * .18 * uLens;
  }
  // curved gallery: colour only in the middle, warm grey toward the edges
  float gray = smoothstep(.12, .85, abs(vNx)) * uCurve;
  float l = dot(col.rgb, vec3(.299, .587, .114));
  col.rgb = mix(col.rgb, vec3(l) * vec3(1.04, .98, .9), gray * .92) * (1. - gray * .25);
  gl_FragColor = col;
}`;

export default function GLStage() {
  useEffect(() => {
    // Any screen 900px or wider with WebGL2 gets the effects, mouse or touch (touch-screen laptops report a
    // coarse pointer, which used to switch the whole layer off). Phones and ?calm=1 keep the plain images.
    // If the window starts narrow and is widened later, the layer starts then.
    if (document.documentElement.classList.contains("calm") || !document.createElement("canvas").getContext("webgl2")) return;
    let disposed = false;
    let started = false;
    let cleanup = () => {};
    const tryStart = () => { if (!started && !disposed && window.innerWidth >= 900) { started = true; window.removeEventListener("resize", tryStart); start(); } };
    window.addEventListener("resize", tryStart);

    const start = () => import("three").then((T) => {
      const THREE = T as typeof import("three");
      if (disposed) return;
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.className = "gl-stage";
      document.body.appendChild(canvas);
      document.documentElement.classList.add("has-gl");
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      const scene = new THREE.Scene();
      const cam = new THREE.OrthographicCamera(0, 1, 0, -1, -1000, 1000);
      const geo = new THREE.PlaneGeometry(1, 1, 32, 32);
      const loader = new THREE.TextureLoader();
      const rtl = document.documentElement.dir === "rtl" ? 1 : 0;
      const res = new THREE.Vector2(1, 1);

      type Item = { el: HTMLElement; mesh: THREE.Mesh; mat: THREE.ShaderMaterial; hover: number; ht: number; mx: number; my: number; ready: boolean; aspect: number };
      const items = new Map<HTMLElement, Item>();

      const tex = (src: string) =>
        new Promise<THREE.Texture>((res) => {
          loader.load(src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; res(t); }, undefined, () => res(new THREE.Texture()));
        });

      const add = async (el: HTMLElement) => {
        if (items.has(el)) return;
        const fin = el.dataset.gl!;
        const sk = el.dataset.glSketch || fin, wi = el.dataset.glWire || fin;
        const mat = new THREE.ShaderMaterial({
          vertexShader: VERT, fragmentShader: FRAG, transparent: true,
          uniforms: {
            tA: { value: null }, tB: { value: null }, tC: { value: null }, uCover: { value: new THREE.Vector2(1, 1) },
            uP: { value: el.dataset.glSketch ? 0 : 1 }, uHover: { value: 0 }, uMouse: { value: new THREE.Vector2(.5, .5) },
            uOpen: { value: 0 }, uVel: { value: 0 }, uRtl: { value: rtl },
            uCurve: { value: el.hasAttribute("data-gl-curve") ? 1 : 0 }, uRes: { value: res }, uAsp: { value: 1 }, uLens: { value: 0 },
          },
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.visible = false;
        scene.add(mesh);
        const it: Item = { el, mesh, mat, hover: 0, ht: 0, mx: .5, my: .5, ready: false, aspect: 1 };
        items.set(el, it);
        const enter = () => (it.ht = 1), leave = () => (it.ht = 0);
        const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); it.mx = (e.clientX - r.left) / r.width; it.my = 1 - (e.clientY - r.top) / r.height; };
        el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave); el.addEventListener("pointermove", move);
        const [a, b, c] = await Promise.all([tex(sk), tex(wi), tex(fin)]);
        if (disposed) return;
        mat.uniforms.tA.value = a; mat.uniforms.tB.value = b; mat.uniforms.tC.value = c;
        const img = c.image as HTMLImageElement | undefined;
        it.aspect = img && img.width ? img.width / img.height : 1;
        it.ready = true;
        el.classList.add("gl-on");
      };

      const scan = () => document.querySelectorAll<HTMLElement>("[data-gl]").forEach(add);
      const mo = new MutationObserver(() => {
        scan();
        items.forEach((it, el) => { if (!el.isConnected) { scene.remove(it.mesh); it.mat.dispose(); items.delete(el); } });
      });
      mo.observe(document.body, { childList: true, subtree: true });
      scan();

      // play the opening wave, then let the page navigate
      const open = (e: Event) => {
        const el = (e as CustomEvent<HTMLElement>).detail;
        const it = items.get(el);
        if (!it) return;
        const t0 = performance.now();
        const step = () => {
          const k = Math.min(1, (performance.now() - t0) / 420);
          it.mat.uniforms.uOpen.value = k;
          if (k < 1) requestAnimationFrame(step);
          else { it.mat.uniforms.uOpen.value = 0; el.classList.remove("gl-on"); }
        };
        step();
      };
      window.addEventListener("gl:open", open);

      let W = 0, H = 0, lastY = window.scrollY, vel = 0, raf = 0;
      const size = () => {
        W = window.innerWidth; H = window.innerHeight;
        renderer.setSize(W, H, false);
        res.set(W, H);
        cam.left = 0; cam.right = W; cam.top = 0; cam.bottom = -H; cam.updateProjectionMatrix();
      };
      size();
      window.addEventListener("resize", size);

      const frame = () => {
        raf = requestAnimationFrame(frame);
        const y = window.scrollY;
        vel += (Math.max(-40, Math.min(40, y - lastY)) / 40 - vel) * 0.12;
        lastY = y;
        items.forEach((it) => {
          const r = it.el.getBoundingClientRect();
          const vis = it.ready && it.el.classList.contains("gl-on") && r.bottom > -50 && r.top < H + 50 && r.right > -200 && r.left < W + 200 && r.width > 2;
          it.mesh.visible = vis;
          if (!vis) return;
          it.mesh.position.set(r.left + r.width / 2, -(r.top + r.height / 2), 0);
          it.mesh.scale.set(r.width, r.height, 1);
          it.hover += (it.ht - it.hover) * 0.08;
          const u = it.mat.uniforms;
          u.uHover.value = it.hover;
          u.uMouse.value.lerp(new THREE.Vector2(it.mx, it.my), 0.15);
          u.uVel.value = vel;
          const p = parseFloat(it.el.dataset.progress ?? "");
          if (!Number.isNaN(p)) u.uP.value = p;
          // object-fit: cover
          const pa = r.width / r.height;
          u.uCover.value.set(Math.min(1, pa / it.aspect), Math.min(1, it.aspect / pa));
          u.uAsp.value = pa;
          if (it.el.dataset.glSketch) u.uLens.value += (it.ht - u.uLens.value) * 0.12;
        });
        renderer.render(scene, cam);
      };
      frame();

      cleanup = () => {
        cancelAnimationFrame(raf);
        mo.disconnect();
        window.removeEventListener("resize", size);
        window.removeEventListener("gl:open", open);
        items.forEach((it) => { it.el.classList.remove("gl-on"); it.mat.dispose(); });
        geo.dispose(); renderer.dispose(); canvas.remove();
        document.documentElement.classList.remove("has-gl");
      };
    });

    tryStart();
    return () => { disposed = true; window.removeEventListener("resize", tryStart); cleanup(); };
  }, []);
  return null;
}
