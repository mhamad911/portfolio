"use client";
import { useEffect, useRef, useState } from "react";
import { useTransitionRouter } from "next-view-transitions";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { deviceOf } from "@/data/projects";
import Showcase, { type ShowItem } from "@/components/Showcase";

type Labels = { sketch: string; wire: string; final: string; open: string; title: string; note: string };

// Selected work as one continuous flight. The section pins and your scroll flies a camera down a copper
// tunnel: grid walls, rings and light streaks rush past and stretch with speed, the camera banks with your
// scroll and leans with the cursor. Every project is a station: the flight slows, its screen hangs in the
// tunnel and is drawn from pencil sketch to wireframe to final while its name and story sit still and
// readable beside it, then the flight moves on. The copper phone rides the middle of the tunnel and becomes
// a tablet for website projects. "Open" dives the camera into the screen before the case study opens.
// Phones, ?calm=1 and screens without WebGL2 get the classic scroll scenes (Showcase).
export default function Tunnel({ items, labels, locale }: { items: ShowItem[]; labels: Labels; locale: "en" | "ar" }) {
  // null until we know which version fits this screen. Rendering the classic scenes first and
  // swapping them out left every section below measured for the wrong page height.
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    const ok = () => window.innerWidth >= 900 && !document.documentElement.classList.contains("calm") && !!document.createElement("canvas").getContext("webgl2");
    setOn(ok());
  }, []);
  useEffect(() => {
    if (on === null) return;
    const r = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(r);
  }, [on]);
  if (on === null) return <div id="work" style={{ minHeight: "100svh" }} />;
  if (!on) return <Showcase items={items} labels={labels} locale={locale} />;
  return <Flight items={items} labels={labels} locale={locale} />;
}

const D = 12; // distance between stations
const AHEAD = 4.4; // how far in front of the camera a station's screen hangs
const TRAVEL = 0.36; // share of each station's scroll spent flying to it

const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// same layout blocks as blockOf() in the screen shader (x0, y0, x1, y1 from the top-left)
const BLOCKS = [[.07, .05, .93, .11], [.07, .14, .93, .42], [.07, .46, .48, .63], [.52, .46, .93, .63], [.07, .67, .93, .715], [.07, .735, .93, .78], [.07, .8, .93, .845], [.07, .865, .93, .91]];

const SCREEN_VERT = /* glsl */ `
varying vec2 vUv; varying float vDepth;
void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`;
// The screen builds itself like a Figma file: a copper frame is drawn on a dotted canvas and
// selected (handles), auto-layout boxes pop in one by one, then the real design pours in from the
// top behind a copper line. Rounded corners, fog, and a dive that squares the corners.
const SCREEN_FRAG = /* glsl */ `
uniform sampler2D tF; uniform float uP, uRtl, uAsp, uDive; uniform vec3 uFog; uniform float uNear, uFar;
varying vec2 vUv; varying float vDepth;
const vec3 COP = vec3(.72, .41, .18);
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float ss(float a, float b, float x){ return smoothstep(a, b, x); }
// layout block k as (x0, y0, x1, y1) from the top-left, in 0..1
vec4 blockOf(float k){
  if (k < .5) return vec4(.07, .05, .93, .11);          // top bar
  if (k < 1.5) return vec4(.07, .14, .93, .42);         // hero
  if (k < 2.5) return vec4(.07, .46, .48, .63);         // card
  if (k < 3.5) return vec4(.52, .46, .93, .63);         // card
  float r = k - 4.;                                     // list rows
  return vec4(.07, .67 + r * .065, .93, .715 + r * .065);
}
void main(){
  vec2 uv = vUv;
  vec2 tl = vec2(uRtl > .5 ? 1. - uv.x : uv.x, 1. - uv.y); // from the top-left (mirrored in Arabic)
  vec2 p = (uv - .5) * vec2(uAsp, 1.);
  float frameA = ss(.0, .24, uP), blocks = ss(.2, .6, uP), pour = ss(.56, .96, uP);
  // canvas: warm paper with Figma's dot grid
  vec2 g = fract(p * 26.) - .5;
  vec3 col = mix(vec3(.985, .965, .94), vec3(.80, .74, .66), (1. - ss(.04, .08, length(g))) * .6);
  // auto-layout blocks pop in, one after another
  for (int n = 0; n < 8; n++) {
    float k = float(n);
    vec4 b = blockOf(k);
    float t = ss(.2 + k * .045, .28 + k * .045, uP);
    vec2 c = (b.xy + b.zw) * .5, hs = (b.zw - b.xy) * .5 * (.6 + .4 * t);
    float d = box((tl - c) * vec2(uAsp, 1.), hs * vec2(uAsp, 1.), .012);
    float inside = (1. - ss(-.001, .001, d)) * t;
    col = mix(col, vec3(.94, .89, .82), inside);
    col = mix(col, COP, (1. - ss(.0, .0025, abs(d))) * t * .7);
  }
  // the real design pours in from the top behind a copper line
  vec3 fin = texture2D(tF, uv).rgb;
  float edge = pour * 1.04;
  col = mix(col, fin, 1. - ss(edge - .004, edge, tl.y));
  float line = (pour > 0. && pour < 1.) ? (1. - ss(.0, .005, abs(tl.y - edge))) : 0.;
  col = mix(col, COP, line);
  // the frame: its outline is drawn around the screen, then it is selected (handles)
  float d = box(p, vec2(uAsp, 1.) * .5 - .006, .03);
  float ang = fract(atan(-p.x * (uRtl > .5 ? -1. : 1.), p.y) / 6.28318 + .5);
  float selectFade = 1. - ss(.94, 1., uP);
  col = mix(col, COP, (1. - ss(.0, .004, abs(d))) * step(ang, frameA) * selectFade);
  vec2 hp = abs(p) - (vec2(uAsp, 1.) * .5 - .006);
  float hd = max(abs(hp.x), abs(hp.y));
  float corner = (1. - step(.016, hd)) * ss(.2, .24, uP) * selectFade;
  col = mix(col, vec3(1.), corner * (1. - step(.011, hd)));
  col = mix(col, COP, corner * step(.011, hd));
  float dd = box(p, vec2(uAsp, 1.) * .5, .035 * (1. - uDive));
  float alpha = 1. - ss(-.002, .002, dd);
  gl_FragColor = vec4(mix(col, uFog, ss(uNear, uFar, vDepth)), alpha);
}`;
const WALL_VERT = SCREEN_VERT;
const WALL_FRAG = /* glsl */ `
uniform vec3 uCol, uFog; uniform float uNear, uFar, uLen, uTime;
varying vec2 vUv; varying float vDepth;
void main(){
  float around = abs(fract(vUv.x * 36.) - .5);
  float along = abs(fract(vUv.y * uLen / 1.5) - .5);
  float line = max(1. - smoothstep(.0, .035, .5 - around), 1. - smoothstep(.0, .03, .5 - along));
  float f = smoothstep(uNear, uFar, vDepth);
  gl_FragColor = vec4(uCol, line * .28 * (1. - f));
}`;
const SHADOW_FRAG = /* glsl */ `
varying vec2 vUv; void main(){ vec2 p = vUv - .5; float a = exp(-dot(p, p) * 9.) * .35; gl_FragColor = vec4(.24, .12, .04, a); }`;

function Flight({ items, labels, locale }: { items: ShowItem[]; labels: Labels; locale: "en" | "ar" }) {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const follow = useRef<HTMLDivElement>(null);
  const router = useTransitionRouter();
  const N = items.length;
  const rtl = locale === "ar";
  // which side each station's screen hangs on (text goes on the other side)
  const sideOf = (i: number) => (i % 2 === 0 ? 1 : -1) * (rtl ? -1 : 1);
  const diveTo = useRef<(i: number, href: string) => void>(() => {});

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current!, canvas = canvasRef.current!, fol = follow.current!;
    const texts = [...el.querySelectorAll<HTMLElement>("[data-station]")];
    const dots = [...el.querySelectorAll<HTMLElement>("[data-dot]")];
    const count = el.querySelector<HTMLElement>("[data-count]")!;
    const curDesign = el.querySelector<HTMLElement>("[data-cursor=design]")!, curDev = el.querySelector<HTMLElement>("[data-cursor=dev]")!;
    let disposed = false, cleanup = () => {};

    import("three").then((T) => {
      const THREE = T as typeof import("three");
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const scene = new THREE.Scene();
      const paper = new THREE.Color("#f4ece1");
      const bg = paper.clone();
      scene.background = bg;
      scene.fog = new THREE.Fog(bg, 7, 30);
      const cam = new THREE.PerspectiveCamera(55, 1, 0.05, 80);
      const L = (N + 2) * D;
      const near = 7, far = 30;

      // walls: a grid like a Figma canvas, wrapped into a tube
      const wallU = { uCol: { value: new THREE.Color("#9a4f22") }, uFog: { value: bg }, uNear: { value: near }, uFar: { value: far }, uLen: { value: L }, uTime: { value: 0 } };
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.3, L, 72, 1, true),
        new THREE.ShaderMaterial({ vertexShader: WALL_VERT, fragmentShader: WALL_FRAG, uniforms: wallU, side: THREE.BackSide, transparent: true, depthWrite: false }));
      wall.rotation.x = Math.PI / 2;
      wall.position.z = D - L / 2;
      scene.add(wall);

      // copper rings every 1.5 units
      const ringN = Math.ceil(L / 1.5);
      const rings = new THREE.InstancedMesh(new THREE.TorusGeometry(4.22, 0.007, 4, 140), new THREE.MeshBasicMaterial({ color: "#b8682c", transparent: true, opacity: 0.7 }), ringN);
      const m4 = new THREE.Matrix4();
      for (let i = 0; i < ringN; i++) rings.setMatrixAt(i, m4.makeTranslation(0, 0, D - i * 1.5));
      scene.add(rings);

      // light streaks along the walls; they stretch with speed
      const SN = 240;
      const streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.014, 1), new THREE.MeshBasicMaterial({ color: "#c8782a", transparent: true, opacity: 0.75 }), SN);
      const sp = Array.from({ length: SN }, () => { const a = Math.random() * Math.PI * 2, r = 3.3 + Math.random() * 0.85; return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: D - Math.random() * L }; });
      const tmpO = new THREE.Object3D();
      const placeStreaks = (len: number) => {
        sp.forEach((s, i) => { tmpO.position.set(s.x, s.y, s.z); tmpO.scale.set(1, 1, len); tmpO.updateMatrix(); streaks.setMatrixAt(i, tmpO.matrix); });
        streaks.instanceMatrix.needsUpdate = true;
      };
      placeStreaks(0.4);
      scene.add(streaks);

      // stations
      const loader = new THREE.TextureLoader();
      const tex = (url: string) => { const t = loader.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t; };
      const planeGeo = new THREE.PlaneGeometry(1, 1);
      const stations = items.map((s, i) => {
        const z = -i * D;
        const side = sideOf(i);
        const asp = s.w / s.h;
        const h = 2.7, w = h * asp;
        const g = new THREE.Group();
        g.position.set(side * 1.6, 0.05, z - AHEAD);
        const u = {
          tF: { value: tex(`/img/station/${s.slug}-final.webp`) },
          uP: { value: 0 }, uRtl: { value: rtl ? 1 : 0 }, uAsp: { value: asp }, uDive: { value: 0 }, uFog: { value: bg }, uNear: { value: near }, uFar: { value: far },
        };
        const screen = new THREE.Mesh(planeGeo, new THREE.ShaderMaterial({ vertexShader: SCREEN_VERT, fragmentShader: SCREEN_FRAG, uniforms: u, transparent: true }));
        screen.scale.set(w, h, 1);
        const shadow = new THREE.Mesh(planeGeo, new THREE.ShaderMaterial({ vertexShader: SCREEN_VERT, fragmentShader: SHADOW_FRAG, transparent: true, depthWrite: false }));
        shadow.scale.set(w * 1.6, h * 1.4, 1); shadow.position.set(0.12 * side, -0.22, -0.05);
        g.add(shadow, screen);
        // the project's boards float deeper in the tunnel on the same side
        s.boards.slice(0, 2).forEach((src, j) => {
          const bm = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ map: tex(src), transparent: true, opacity: 0.92 }));
          bm.scale.set(1.5, 1.5, 1);
          bm.position.set(side * (1.6 + j * 0.5), j === 0 ? 1.55 : -1.6, -3 - j * 2.2);
          bm.rotation.y = -side * 0.25;
          g.add(bm);
        });
        // a ring in the project's colour marks the station
        const ring = new THREE.Mesh(new THREE.TorusGeometry(4.18, 0.03, 6, 160), new THREE.MeshBasicMaterial({ color: s.accent }));
        ring.position.z = z - AHEAD;
        scene.add(g, ring);
        return { g, screen, u, ring, side, accent: new THREE.Color(s.accent), z };
      });

      const size = () => {
        const W = canvas.clientWidth, H = canvas.clientHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
        renderer.setSize(W, H, false);
        cam.aspect = W / H; cam.updateProjectionMatrix();
      };
      size();
      window.addEventListener("resize", size);

      // scroll -> progress through the flight
      let target = 0, cur = 0, vel = 0, visible = false, raf = 0, dive = 0, diving = -1;
      const st = ScrollTrigger.create({
        trigger: el, start: "top top", end: "bottom bottom",
        onUpdate: (s) => { target = s.progress; },
        onToggle: (s) => { fol.dataset.active = s.isActive ? "1" : "0"; },
      });
      // draw whenever any part of the section is on screen
      const seen = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onToggle: (s) => { visible = s.isActive; if (s.isActive) loop(); } });
      let mx = 0, my = 0, cmx = 0, cmy = 0;
      const onMove = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; };
      window.addEventListener("pointermove", onMove, { passive: true });

      diveTo.current = (i: number, href: string) => {
        if (diving >= 0) return;
        diving = i;
        gsap.to({ v: 0 }, { v: 1, duration: 0.9, ease: "expo.in", onUpdate: function () { dive = this.targets()[0].v; }, onComplete: () => router.push(href) });
      };

      const tmpV = new THREE.Vector3();
      const camPos = new THREE.Vector3(), look = new THREE.Vector3(), tmpC = new THREE.Color();
      let lastKey = "";
      const loop = () => {
        cancelAnimationFrame(raf);
        if (!visible || disposed) return;
        raf = requestAnimationFrame(loop);
        const prev = cur;
        cur += (target - cur) * 0.085;
        vel += ((cur - prev) * 60 * N - vel) * 0.12;
        cmx += (mx - cmx) * 0.05; cmy += (my - cmy) * 0.05;
        const time = performance.now() / 1000;

        // where are we: station i, f = progress inside its stretch
        const u = cur * (N + 0.45);
        const i = Math.min(N - 1, Math.floor(u)), f = u - i;
        const exit = clamp(u - N); // after the last station the flight runs on into the dark
        const travel = sm(0, TRAVEL, f);
        const dwell = clamp((f - TRAVEL) / (1 - TRAVEL));
        const from = i === 0 ? D * 0.9 : stations[i - 1].z, to = stations[i].z;
        const z = from + (to - from) * travel - dwell * 0.6 - exit * D * 1.4;

        // camera: banks with speed, leans with the cursor, glances toward the screen while you read
        const st_ = stations[i];
        const glance = sm(0.1, 0.5, dwell) * (1 - exit);
        camPos.set(cmx * 0.35 + st_.side * glance * 0.35, -cmy * 0.25, z);
        if (diving >= 0) {
          const d = stations[diving];
          const target3 = new THREE.Vector3().setFromMatrixPosition(d.screen.matrixWorld);
          camPos.lerp(target3.clone().add(new THREE.Vector3(0, 0, 1.15)), dive);
          d.u.uDive.value = dive;
        }
        cam.position.copy(camPos);
        look.set(st_.side * glance * 0.9 + cmx * 0.4, -cmy * 0.2, z - 6);
        if (diving >= 0) look.lerp(new THREE.Vector3().setFromMatrixPosition(stations[diving].screen.matrixWorld), dive);
        cam.lookAt(look);
        cam.rotation.z += clamp(-vel * 0.5, -0.35, 0.35) + Math.sin(time * 0.4) * 0.01;
        const fov = 55 + clamp(Math.abs(vel) * 22, 0, 20) - dive * 14;
        if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = fov; cam.updateProjectionMatrix(); }

        // stations: screens turn to face you and draw themselves while you're there
        stations.forEach((s, n) => {
          const here = n === i ? dwell : n < i ? 1 : 0;
          s.u.uP.value = n === i ? sm(0.05, 0.75, dwell) : n < i ? 1 : 0;
          s.g.rotation.y = -s.side * (0.42 - 0.3 * sm(0, 0.6, here));
          s.g.position.y = 0.05 + Math.sin(time * 0.8 + n) * 0.04;
          const pulse = n === i ? sm(0, 0.25, dwell) * (1 - sm(0.85, 1, dwell)) : 0;
          s.ring.scale.setScalar(1 - pulse * 0.04);
        });

        // the tunnel takes on a touch of the project's colour
        tmpC.copy(paper).lerp(st_.accent, 0.07 * sm(0, 0.3, dwell) * (1 - exit));
        bg.copy(tmpC);
        placeStreaks(0.35 + Math.min(Math.abs(vel) * 9, 7));
        wallU.uTime.value = time;

        // text: still and readable during the stop
        texts.forEach((t, n) => {
          const show = n === i ? sm(0.08, 0.32, dwell) * (1 - sm(0.9, 1, dwell)) * (1 - exit) : 0;
          t.style.opacity = show.toFixed(3);
          t.style.transform = `translate3d(0, ${((1 - show) * 30).toFixed(1)}px, 0)`;
          t.style.visibility = show > 0.01 ? "visible" : "hidden";
        });
        dots.forEach((d, n) => d.classList.toggle("is-on", n === i));
        count.textContent = `${String(i + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;

        // the phone rides the middle while flying; during a stop it rests beside the text
        const restX = st_.side > 0 ? 0.3 : 0.7;
        const k = 1 - sm(0.05, 0.4, dwell) * (1 - exit);
        fol.style.left = `${((0.5 * k + restX * (1 - k)) * 100).toFixed(2)}%`;
        fol.style.top = `${(60 + (1 - k) * 18 + exit * 40).toFixed(2)}%`;
        fol.dataset.phoneS = (0.3 - (1 - k) * 0.06).toFixed(3);
        // the phone shows the layout while the screen is being built, then the final design (no pencil sketch)
        const stage = st_.u.uP.value < 0.56 ? 1 : 2;
        const key = `project:${items[i].slug}:${stage}`;
        if (key !== lastKey) { fol.dataset.phone = key; fol.dataset.phoneDevice = deviceOf(items[i].slug); lastKey = key; }

        // two multiplayer cursors do the work on the screen being built
        const P = st_.u.uP.value, live = diving < 0 && exit === 0 && dwell > 0.03 && P < 0.995;
        const put = (c: HTMLElement, on: boolean, x: number, y: number) => {
          if (!on) { c.style.opacity = "0"; return; }
          tmpV.set((rtl ? 1 - x : x) - 0.5, 0.5 - y, 0).applyMatrix4(st_.screen.matrixWorld).project(cam);
          c.style.opacity = "1";
          c.style.transform = `translate3d(${((tmpV.x + 1) / 2 * canvas.clientWidth).toFixed(1)}px, ${((1 - tmpV.y) / 2 * canvas.clientHeight).toFixed(1)}px, 0)`;
        };
        // Design draws the frame, then drops each block in; Dev follows the line the design pours behind
        let dx = 1, dy = 1;
        if (P < 0.24) { const t = (P / 0.24) * 4, e = t % 1; [dx, dy] = t < 1 ? [e, 0] : t < 2 ? [1, e] : t < 3 ? [1 - e, 1] : [0, 1 - e]; }
        else if (P < 0.6) { const k = Math.min(7, Math.floor((P - 0.2) / 0.045)); const b = BLOCKS[k]; [dx, dy] = [(b[0] + b[2]) / 2 + 0.06, (b[1] + b[3]) / 2]; }
        put(curDesign, live, dx, dy);
        const pour = sm(0.56, 0.96, P);
        put(curDev, live && P > 0.5, 0.55 + Math.sin(time * 1.3) * 0.25, Math.min(1, pour * 1.04));
        texts[i].querySelectorAll<HTMLElement>("[data-stage-pill]").forEach((pl, n) => pl.classList.toggle("is-on", n === (P < 0.22 ? 0 : P < 0.56 ? 1 : 2)));

        renderer.render(scene, cam);
      };
      visible = seen.isActive;
      if (visible) loop(); else renderer.render(scene, cam);

      cleanup = () => {
        cancelAnimationFrame(raf);
        st.kill(); seen.kill();
        window.removeEventListener("resize", size);
        window.removeEventListener("pointermove", onMove);
        fol.dataset.active = "0";
        scene.traverse((o) => { const m = o as import("three").Mesh; m.geometry?.dispose(); const mat = m.material as import("three").Material | undefined; mat?.dispose(); });
        stations.forEach((s) => s.u.tF.value.dispose());
        renderer.dispose();
      };
    });
    return () => { disposed = true; cleanup(); };
  }, [N, items, rtl, router]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div id="work" className="relative">
      {/* zoom through: the phone flies to the middle and grows until its screen is the whole page */}
      <div data-phone-scope className="relative h-[135svh]">
        <div aria-hidden className="sticky top-0 h-[100svh]" data-phone={`project:${items[0].slug}:0`} data-phone-title={items[0].title} data-phone-fill data-phone-r="0,0,0" />
      </div>
      <section ref={root} aria-label={labels.title} className="relative" style={{ height: `${N * 150 + 80}svh` }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />
          <div className="pointer-events-none absolute inset-x-0 top-0 z-[2] mx-auto flex max-w-[1400px] items-start justify-between px-10 pt-28">
            <div>
              <h2 className="kicker">{labels.title}</h2>
              <p className="mt-2 max-w-xs text-[13px] text-ink-2">{labels.note}</p>
            </div>
            <p data-count className="font-mono text-[13px] text-ink-2">01 / {String(N).padStart(2, "0")}</p>
          </div>

          {items.map((s, i) => {
            return (
              <article key={s.slug} data-station aria-labelledby={`tun-${s.slug}`} style={{ opacity: 0, visibility: "hidden" }}
                className={`absolute top-[30%] z-[3] w-[30vw] max-w-[440px] ${sideOf(i) > 0 ? "left-[7vw]" : "right-[7vw]"}`}>
                <p className="kicker"><span className="text-copper">{String(i + 1).padStart(2, "0")}</span> / {String(N).padStart(2, "0")}</p>
                <h3 id={`tun-${s.slug}`} className="mt-4 font-display text-[clamp(40px,4.4vw,72px)] font-extrabold leading-[.92] tracking-[-.04em]">{s.title}</h3>
                <p className="mt-5 text-[17px] leading-relaxed text-ink-2">{s.line}</p>
                <p className="mt-3 text-[13px] text-muted">{s.meta}</p>
                <div className="mt-5 flex gap-2 text-[12px]" aria-hidden>
                  <span data-stage-pill className="stage-pill rounded-full border border-line bg-paper/70 px-3 py-1">{labels.sketch}</span>
                  <span data-stage-pill className="stage-pill rounded-full border border-line bg-paper/70 px-3 py-1">{labels.wire}</span>
                  <span data-stage-pill className="stage-pill rounded-full border border-line bg-paper/70 px-3 py-1">{labels.final}</span>
                </div>
                <a href={s.href} data-ink-skip="always" data-magnetic onClick={(e) => { if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); diveTo.current(i, s.href); }}
                  className="mt-8 inline-flex items-center gap-3 rounded-full bg-ink px-6 py-3.5 text-[15px] text-paper transition-colors hover:bg-copper">
                  {s.cta} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
                </a>
              </article>
            );
          })}

          {/* stations along the bottom */}
          <ol aria-hidden className="pointer-events-none absolute inset-x-0 bottom-7 z-[2] mx-auto flex max-w-[1400px] justify-center gap-6 px-10 text-[12px]">
            {items.map((s) => <li key={s.slug} data-dot className="tunnel-dot">{s.title}</li>)}
          </ol>

          {/* multiplayer cursors, placed on the screen being built */}
          {(["design", "dev"] as const).map((c) => (
            <div key={c} data-cursor={c} aria-hidden className="mp-cursor pointer-events-none absolute left-0 top-0 z-[4]" style={{ opacity: 0 }}>
              <svg width="18" height="20" viewBox="0 0 18 20"><path d="M1 1l15 7-6.5 2L7 18z" fill={c === "design" ? "#b8692e" : "#1c130d"} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg>
              <span style={{ background: c === "design" ? "#b8692e" : "#1c130d" }}>{c === "design" ? "Design" : "Dev"}</span>
            </div>
          ))}

          <div ref={follow} aria-hidden data-phone-follow data-active="0" data-phone={`project:${items[0].slug}:0`} data-phone-s=".3"
            className="pointer-events-none absolute h-[20svh] w-[8vw] -translate-x-1/2 -translate-y-1/2" style={{ left: "50%", top: "60%" }} />
        </div>
      </section>
    </div>
  );
}
