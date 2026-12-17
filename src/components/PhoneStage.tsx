"use client";
import { useEffect } from "react";
import type * as THREE from "three";
import { drawScreen, SW, SH } from "@/lib/screens";

// The travelling phone. One fixed WebGL canvas holds a 3D phone that follows the visitor through the site.
// Pages mark where it should rest with [data-phone="<screen key>"] elements: it docks on the stop whose
// section is in the middle of the screen, then flies (arcing, sometimes spinning) to the next one as you scroll,
// its screen dissolving to the next screen through a copper edge. Options on a stop:
//   data-phone-s     height as a share of the viewport (default .46)
//   data-phone-r     "rx,ry,rz" in degrees (mirrored in Arabic)
//   data-phone-spin  turn once on the way in
//   data-phone-title / -t1 / -t2   text for the drawn screen
//   data-phone-scope on an ancestor: the box whose middle decides when the stop is active (default: section)
// [data-phone-follow][data-active="1"] overrides the stops (the work list's hover preview).
// Project stops read their sketch / wireframe / final stage live from the scene's [data-media] progress.

const SCREEN_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tA; uniform sampler2D tB; uniform float uMix; uniform float uGlare; uniform float uTime;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){
  // glass: rounded rect in a 0.47 x 0.985 plane
  vec2 P = (vUv - .5) * vec2(.47, .985);
  float glass = box(P, vec2(.235, .4925), .066);
  if (glass > 0.) discard;
  float scr = box(P, vec2(.2205, .478), .054);
  // the next screen is painted down from the top by a copper line with a soft, hand-drawn edge
  float n = (1. - vUv.y) * .86 + vUv.x * .08 + (noise(vUv * vec2(5., 2.)) - .5) * .1 + (noise(vUv * vec2(60., 8.)) - .5) * .015;
  float e = uMix * 1.2 - .1;
  float m = smoothstep(e - .008, e + .008, n);
  vec3 a = texture2D(tA, vUv).rgb, b = texture2D(tB, vUv).rgb;
  vec3 col = mix(b, a, m);
  float on = step(.001, uMix) * step(uMix, .999);
  float edge = (1. - smoothstep(0., .006, abs(n - e))) * on;
  float glow = (1. - smoothstep(0., .05, abs(n - e))) * on * .35;
  col = mix(col, vec3(.79, .47, .16), edge) + vec3(.9, .5, .2) * glow;
  // bezel and island
  col = mix(col, vec3(.035, .03, .028), smoothstep(-.002, .002, scr));
  float island = box(P - vec2(0., .448), vec2(.052, .0135), .0135);
  col = mix(vec3(.02), col, smoothstep(-.001, .001, island));
  // glass reflection sweeping with the phone's turn
  float g = smoothstep(.0, .25, .25 - abs((vUv.x + vUv.y * .55) - (uGlare + .4))) * .22;
  col += g;
  gl_FragColor = vec4(col, 1.);
}`;
const SCREEN_VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

type Stop = { el: HTMLElement; x: number; y: number; c: number; s: number; r: [number, number, number]; spin: boolean; key: string };

export default function PhoneStage() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !document.createElement("canvas").getContext("webgl2")) return;
    let disposed = false, cleanup = () => {};

    Promise.all([
      import("three"),
      import("three/examples/jsm/geometries/RoundedBoxGeometry.js"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
    ]).then(async ([T, RB, RE]) => {
      const THREE = T as typeof import("three");
      if (disposed) return;
      await document.fonts?.ready;
      const html = document.documentElement;
      const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.className = "phone-stage";
      document.body.appendChild(canvas);
      html.classList.add("has-phone");

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, fine ? 2 : 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RE.RoomEnvironment(), 0.04).texture;
      const key = new THREE.DirectionalLight(0xfff1e0, 1.6); key.position.set(-1, 1.5, 2); scene.add(key);
      const cam = new THREE.PerspectiveCamera(28, 1, 1, 20000);

      // ---- the phone, 1 unit tall ----
      const phone = new THREE.Group();
      const BW = 0.49, BD = 0.062;
      const metal = new THREE.MeshPhysicalMaterial({ color: 0xa8775a, metalness: 0.92, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.25 });
      const back = new THREE.MeshPhysicalMaterial({ color: 0xc9a68a, metalness: 0.2, roughness: 0.55, clearcoat: 0.3 });
      const body = new THREE.Mesh(new RB.RoundedBoxGeometry(BW, 1, BD, 8, 0.075), [metal, metal, metal, metal, metal, back]);
      phone.add(body);
      const bump = new THREE.Mesh(new RB.RoundedBoxGeometry(0.19, 0.19, 0.016, 4, 0.045), back);
      bump.position.set(-BW / 2 + 0.125, 0.5 - 0.125, -BD / 2 - 0.006); phone.add(bump);
      const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x0c0a09, metalness: 0.3, roughness: 0.08, clearcoat: 1 });
      const lensGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.012, 32);
      [[-0.04, 0.04], [-0.04, -0.04], [0.045, 0]].forEach(([x, y]) => {
        const l = new THREE.Mesh(lensGeo, lensMat); l.rotation.x = Math.PI / 2;
        l.position.set(bump.position.x + x, bump.position.y + y, -BD / 2 - 0.016); phone.add(l);
      });
      const btnGeo = new THREE.BoxGeometry(0.008, 0.08, 0.02);
      [[BW / 2 + 0.002, 0.2], [-BW / 2 - 0.002, 0.24], [-BW / 2 - 0.002, 0.13]].forEach(([x, y]) => {
        const b = new THREE.Mesh(btnGeo, metal); b.position.set(x, y, 0); phone.add(b);
      });
      const blank = new THREE.DataTexture(new Uint8Array([244, 236, 225, 255]), 1, 1); blank.needsUpdate = true;
      const smat = new THREE.ShaderMaterial({
        vertexShader: SCREEN_VERT, fragmentShader: SCREEN_FRAG,
        uniforms: { tA: { value: blank }, tB: { value: blank }, uMix: { value: 0 }, uGlare: { value: 0 }, uTime: { value: 0 } },
      });
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.47, 0.985), smat);
      screen.position.z = BD / 2 + 0.0008; phone.add(screen);
      scene.add(phone);

      // soft shadow on the page behind it
      const sc = document.createElement("canvas"); sc.width = sc.height = 128;
      const sg = sc.getContext("2d")!; const gr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, "rgba(60,30,10,.55)"); gr.addColorStop(1, "rgba(60,30,10,0)"); sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
      scene.add(shadow);

      // ---- screens ----
      const rtl = html.dir === "rtl";
      const probe = document.createElement("span"); probe.style.cssText = "position:absolute;visibility:hidden"; document.body.appendChild(probe);
      const fam = (v: string) => { probe.style.fontFamily = `var(${v})`; return getComputedStyle(probe).fontFamily || "sans-serif"; };
      const fonts = { display: fam("--font-display"), body: fam("--font-body"), serif: fam("--font-serif") };
      probe.remove();
      const texs = new Map<string, THREE.Texture | null>();
      const getTex = (k: string, el: HTMLElement) => {
        const id = k + "|" + (el.dataset.phoneT1 ?? "");
        if (texs.has(id)) return texs.get(id) ?? null;
        texs.set(id, null);
        drawScreen(k, { rtl, ...fonts, t1: el.dataset.phoneT1 ?? "", t2: el.dataset.phoneT2 ?? "", title: el.dataset.phoneTitle ?? "" }).then((cv) => {
          if (disposed) return;
          const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texs.set(id, t);
        });
        return null;
      };
      let shown = "", wanted = "", mixT = 1;
      const want = (k: string, el: HTMLElement) => {
        const id = k + "|" + (el.dataset.phoneT1 ?? "");
        const t = getTex(k, el);
        if (!t || id === shown || id === wanted) return;
        if (mixT < 1) { smat.uniforms.tA.value = smat.uniforms.tB.value; }
        wanted = id; smat.uniforms.tB.value = t; mixT = 0;
      };

      // ---- stops ----
      let stops: HTMLElement[] = [];
      const scan = () => { stops = [...document.querySelectorAll<HTMLElement>("[data-phone]:not([data-phone-follow])")]; };
      scan();
      let scanT = 0;
      const mo = new MutationObserver(() => { clearTimeout(scanT); scanT = window.setTimeout(scan, 60); });
      mo.observe(document.body, { childList: true, subtree: true });

      let W = 0, H = 0;
      const size = () => {
        W = window.innerWidth; H = window.innerHeight;
        renderer.setSize(W, H, false);
        cam.aspect = W / H; cam.position.set(0, 0, H / 2 / Math.tan(THREE.MathUtils.degToRad(14))); cam.near = 10; cam.far = cam.position.z * 4;
        cam.updateProjectionMatrix();
      };
      size();
      window.addEventListener("resize", size);

      const deg = Math.PI / 180, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
      const sm = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
      const stageOf = (el: HTMLElement) => {
        const p = parseFloat(el.closest("[data-show]")?.querySelector<HTMLElement>("[data-media]")?.dataset.progress ?? "1");
        return p >= 0.75 ? 2 : p >= 0.25 ? 1 : 0;
      };
      const read = (el: HTMLElement): Stop | null => {
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        const scope = (el.closest("[data-phone-scope]") ?? el.closest("section,footer") ?? el) as HTMLElement;
        const sr = scope.getBoundingClientRect();
        const c = sr.height > H ? clamp(H / 2, sr.top + H / 2, sr.bottom - H / 2) : sr.top + sr.height / 2;
        const rot = (el.dataset.phoneR ?? "0,-18,0").split(",").map(Number) as [number, number, number];
        if (rtl) { rot[1] = -rot[1]; rot[2] = -rot[2]; }
        let k = el.dataset.phone;
        if (!k) return null;
        if (k.startsWith("project:") && k.split(":").length === 2) k += ":" + stageOf(el);
        // fill: big enough that the screen covers the viewport (0.441 x 0.956 of the phone's height is screen)
        const fill = el.hasAttribute("data-phone-fill") ? Math.max(W / (0.441 * H), 1 / 0.956) * 1.06 : 0;
        return { el, x: r.left + r.width / 2, y: r.top + r.height / 2, c, s: fill || parseFloat((W < 768 && el.dataset.phoneSm) || el.dataset.phoneS || ".46"), r: rot, spin: el.hasAttribute("data-phone-spin"), key: k };
      };

      // current pose, damped toward the target
      const cur = { x: W / 2, y: H * 1.3, s: 0, rx: 0, ry: 0, rz: 0 };
      let mx = 0, my = 0, cmx = 0, cmy = 0, follow = 0, lastY = window.scrollY, vel = 0, last = performance.now(), raf = 0;
      let started = !html.classList.contains("pl");
      const go = () => { started = true; };
      window.addEventListener("intro:start", go, { once: true });
      const onMove = (e: PointerEvent) => { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; };
      if (fine) window.addEventListener("pointermove", onMove, { passive: true });

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        const y = window.scrollY;
        vel += (clamp((y - lastY) / 60, -1, 1) - vel) * 0.1; lastY = y;
        html.style.setProperty("--vel", vel.toFixed(3));
        cmx += (mx - cmx) * 0.06; cmy += (my - cmy) * 0.06;

        const list = stops.map(read).filter((s): s is Stop => !!s);
        let tx = W / 2, ty = H * 1.4, ts = 0, trx = 0, tryy = 0, trz = 0, k = "", kel: HTMLElement | null = null;
        if (list.length && started) {
          let i = -1;
          list.forEach((s, n) => { if (s.c <= H / 2 + 0.5) i = n; });
          const a = list[Math.max(0, i)], b = list[Math.min(list.length - 1, i + 1)];
          const t = i < 0 || a === b ? 0 : clamp((H / 2 - a.c) / (b.c - a.c));
          const e = sm(0.18, 0.82, t);
          const arc = Math.sin(e * Math.PI);
          const spin = b.spin && a.s < 1.5;
          tx = a.x + (b.x - a.x) * e;
          ty = a.y + (b.y - a.y) * e - arc * H * 0.07;
          ts = (a.s + (b.s - a.s) * e) * (1 + arc * 0.1);
          trx = a.r[0] + (b.r[0] - a.r[0]) * e;
          tryy = a.r[1] + (b.r[1] - a.r[1]) * e + (spin ? e * 360 * (b.x < a.x ? -1 : 1) : 0);
          trz = a.r[2] + (b.r[2] - a.r[2]) * e - arc * 8 * (b.x < a.x ? -1 : 1);
          if (spin && e >= 0.999) tryy -= 360 * (b.x < a.x ? -1 : 1);
          const near = e < 0.5 ? a : b; k = near.key; kel = near.el;
        }
        // the work list preview wins while you hover a row
        const f = document.querySelector<HTMLElement>("[data-phone-follow][data-active='1']");
        follow += ((f ? 1 : 0) - follow) * 0.12;
        if (f && follow > 0.01) {
          const r = f.getBoundingClientRect();
          tx += (r.left + r.width / 2 - tx) * follow; ty += (r.top + r.height / 2 - ty) * follow;
          ts += (parseFloat(f.dataset.phoneS ?? ".34") - ts) * follow;
          tryy += (-14 + cmx * 40 - tryy) * follow; trx += (6 - trx) * follow; trz += (-6 + vel * 20 - trz) * follow;
          if (follow > 0.5 && f.dataset.phone) { k = f.dataset.phone; kel = f; }
        }
        if (k && kel) want(k, kel);
        if (mixT < 1) {
          mixT = Math.min(1, mixT + dt / 0.75);
          smat.uniforms.uMix.value = mixT * mixT * (3 - 2 * mixT);
          if (mixT >= 1) { smat.uniforms.tA.value = smat.uniforms.tB.value; smat.uniforms.uMix.value = 0; shown = wanted; }
        }

        // cursor tilt + idle float
        const time = now / 1000;
        trx += cmy * 14 + Math.sin(time * 0.9) * 1.5; tryy += cmx * 22; trz += Math.sin(time * 0.7) * 1.2;
        ty += Math.sin(time * 1.1) * 6;
        // unwrap so a spin settles the short way round
        while (tryy - cur.ry > 180) cur.ry += 360;
        while (cur.ry - tryy > 180) cur.ry -= 360;
        const kk = 1 - Math.pow(1 - 0.12, dt * 60), kr = 1 - Math.pow(1 - 0.09, dt * 60);
        cur.x += (tx - cur.x) * kk; cur.y += (ty - cur.y) * kk; cur.s += (ts - cur.s) * kk;
        cur.rx += (trx - cur.rx) * kr; cur.ry += (tryy - cur.ry) * kr; cur.rz += (trz - cur.rz) * kr;

        const hpx = cur.s * H;
        phone.visible = shadow.visible = hpx > 4;
        phone.position.set(cur.x - W / 2, H / 2 - cur.y, 0);
        phone.scale.setScalar(hpx);
        phone.rotation.set(cur.rx * deg, cur.ry * deg, cur.rz * deg);
        smat.uniforms.uGlare.value = Math.sin(cur.ry * deg) * 0.6 + cmx * 0.3;
        // the shadow falls down-right on the page and fades when the phone is huge (zooming through)
        shadow.position.set(cur.x - W / 2 + hpx * 0.06, H / 2 - cur.y - hpx * 0.08, -hpx * 0.6);
        shadow.scale.set(hpx * 0.9, hpx * 1.15, 1);
        (shadow.material as THREE.MeshBasicMaterial).opacity = clamp(1.4 - cur.s) * 0.8;
        renderer.render(scene, cam);
      };
      raf = requestAnimationFrame(frame);

      cleanup = () => {
        cancelAnimationFrame(raf); mo.disconnect();
        window.removeEventListener("resize", size); window.removeEventListener("pointermove", onMove); window.removeEventListener("intro:start", go);
        html.classList.remove("has-phone"); html.style.removeProperty("--vel");
        texs.forEach((t) => t?.dispose()); renderer.dispose(); pmrem.dispose(); canvas.remove();
      };
    });
    return () => { disposed = true; cleanup(); };
  }, []);
  return null;
}

export const PHONE_SCREEN = { w: SW, h: SH };
