"use client";
import { useEffect } from "react";
import { getProject } from "@/data/projects";
import type * as THREE from "three";
import { drawScreen } from "@/lib/screens";

// The travelling device. One fixed WebGL canvas holds a 3D phone that follows the visitor through the site.
// Pages mark where it should rest with [data-phone="<screen key>"] elements: it docks on the stop whose
// section is in the middle of the screen, then flies (arcing, sometimes spinning) to the next one as you scroll,
// its screen repainted by a copper line. For websites it morphs into a landscape tablet and back.
// A copper cable hangs from its port and swings with real (verlet) physics: the thread of the site.
// Options on a stop:
//   data-phone-s / -sm  height as a share of the viewport (desktop / under 768px)
//   data-phone-r        "rx,ry,rz" in degrees (mirrored in Arabic)
//   data-phone-device   "tablet" for websites and dashboards
//   data-phone-spin     turn once on the way in
//   data-phone-fill     grow until the screen covers the viewport (the zoom-through)
//   data-phone-title / -t1 / -t2   text for the drawn screen
//   data-phone-scope on an ancestor: the box whose middle decides when the stop is active (default: section)
// [data-phone-follow][data-active="1"] overrides the stops (the work list's hover preview).

const SCREEN_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tA; uniform sampler2D tB; uniform float uMix; uniform float uGlare;
uniform vec2 uSize; uniform float uRad; uniform float uBez; uniform float uRim; uniform float uTab; uniform float uAA; uniform float uAB;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
// distance to the phone's outline: Apple-style continuous corners (superellipse, n = 4), the same curve
// the 3D body is built from; dividing by the gradient turns it into a true distance, so every inset is even
float sq(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r; vec2 c = max(q, 0.);
  float L = pow(pow(c.x, 4.) + pow(c.y, 4.), .25);
  if (L <= 0.) return max(q.x, q.y) - r;
  float g = length(c * c * c) / (L * L * L);
  return (L - r) / max(g, .5);
}
// cover a screen of aspect pa with a texture of aspect ta, keeping the texture's top edge
vec2 cov(vec2 u, float pa, float ta){
  vec2 s = pa > ta ? vec2(1., ta / pa) : vec2(pa / ta, 1.);
  return vec2((u.x - .5) * s.x + .5, u.y * s.y + (1. - s.y));
}
void main(){
  vec2 P = (vUv - .5) * uSize;
  float edge0 = sq(P, uSize * .5, uRad);
  if (edge0 > -uRim * .5) discard;
  float scr = edge0 + uRim + uBez;
  vec2 h = uSize * .5 - uRim - uBez;
  vec2 su = clamp((P + h) / (2. * h), 0., 1.);
  // the next screen is painted down from the top by a copper line with a soft, hand-drawn edge
  float n = (1. - su.y) * .86 + su.x * .08 + (noise(su * vec2(5., 2.)) - .5) * .1 + (noise(su * vec2(60., 8.)) - .5) * .015;
  float e = uMix * 1.2 - .1;
  float m = smoothstep(e - .008, e + .008, n);
  float pa = h.x / h.y;
  vec3 col = mix(texture2D(tB, cov(su, pa, uAB)).rgb, texture2D(tA, cov(su, pa, uAA)).rgb, m);
  float on = step(.001, uMix) * step(uMix, .999);
  float edge = (1. - smoothstep(0., .006, abs(n - e))) * on;
  float glow = (1. - smoothstep(0., .05, abs(n - e))) * on * .35;
  col = mix(col, vec3(.79, .47, .16), edge) + vec3(.9, .5, .2) * glow;
  // bezel; the phone's island fades into the tablet's camera dot
  col = mix(col, vec3(.035, .03, .028), smoothstep(-.0015, .0015, scr));
  float island = box(P - vec2(0., h.y - .0285), vec2(.062, .0175), .0175);
  col = mix(vec3(.02), col, mix(1., smoothstep(-.001, .001, island), 1. - uTab));
  float dot = length(P - vec2(0., h.y + uBez * .5)) - .007;
  col = mix(vec3(.08), col, mix(1., smoothstep(-.001, .001, dot), uTab));
  // glass reflection sweeping with the turn and the cursor
  float g = smoothstep(.0, .25, .25 - abs((vUv.x + vUv.y * .55) - (uGlare + .4))) * .2;
  col += g;
  gl_FragColor = vec4(col, 1.);
}`;
const SCREEN_VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

type Stop = { el: HTMLElement; x: number; y: number; c: number; s: number; r: [number, number, number]; spin: boolean; key: string; dev: number; fill: boolean };

export default function PhoneStage() {
  useEffect(() => {
    const reduce = document.documentElement.classList.contains("calm");
    if (reduce || !document.createElement("canvas").getContext("webgl2")) return;
    let disposed = false, cleanup = () => {};

    Promise.all([
      import("three"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
    ]).then(async ([T, RE]) => {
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
      // the phone is clickable: an invisible link laid over it opens the project on its screen,
      // or the quick contact panel when it shows my name (hero, footer). Focusable for keyboards.
      const hit = document.createElement("a");
      hit.className = "phone-hit"; hit.href = "#"; hit.hidden = true;
      hit.innerHTML = '<span class="phone-tip"></span>';
      document.body.appendChild(hit);
      const tip = hit.firstElementChild as HTMLElement;
      let hitKey = "";
      hit.addEventListener("click", (e) => {
        if (hit.dataset.mode === "contact") { e.preventDefault(); window.dispatchEvent(new Event("quick-contact")); }
      });

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, fine ? 2 : 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RE.RoomEnvironment(), 0.04).texture;
      const key = new THREE.DirectionalLight(0xfff1e0, 1.6); key.position.set(-1, 1.5, 2); scene.add(key);
      // a warm light that follows the cursor, so the metal catches it
      const lamp = new THREE.PointLight(0xffd2a6, 0, 0, 0); scene.add(lamp);
      const cam = new THREE.PerspectiveCamera(28, 1, 1, 20000);

      // ---- the device: 1 unit tall, modelled on iPhone 18 Pro Max proportions (163.4 x 78.0 x 8.75 mm),
      // in copper and cream, no logo. Width morphs from phone (.4774) to landscape tablet (1.42). ----
      const PW = 78.0 / 163.4, PD = 8.75 / 163.4;
      const dev = new THREE.Group();
      const metal = new THREE.MeshPhysicalMaterial({ color: 0xb07a58, metalness: 0.92, roughness: 0.24, clearcoat: 0.7, clearcoatRoughness: 0.18, sheen: 0.4, sheenColor: new THREE.Color(0xffc9a0) });
      const back = new THREE.MeshPhysicalMaterial({ color: 0xe8d6c0, metalness: 0.04, roughness: 0.55, clearcoat: 0.8, clearcoatRoughness: 0.45 });
      const plateauMat = new THREE.MeshPhysicalMaterial({ color: 0xb98462, metalness: 0.85, roughness: 0.34, clearcoat: 0.6 });
      // the outline: straight sides and continuous (superellipse, n = 4) corners; the screen shader uses the same curve
      const outline = (hw: number, hh: number, r: number) => {
        const sh = new THREE.Shape(), N = 18;
        ([[hw - r, hh - r, 0], [-hw + r, hh - r, 1], [-hw + r, -hh + r, 2], [hw - r, -hh + r, 3]] as const).forEach(([cx, cy, k]) => {
          for (let i = 0; i <= N; i++) {
            const t = (k + i / N) * Math.PI / 2, c = Math.cos(t), si = Math.sin(t);
            const x = cx + r * Math.sign(c) * Math.sqrt(Math.abs(c)), y = cy + r * Math.sign(si) * Math.sqrt(Math.abs(si));
            if (k === 0 && i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
          }
        });
        return sh;
      };
      const RIM = 0.0042, BEV = 0.006; // metal edge seen around the glass; front/back edge rounding
      const bodyGeo = (w: number, d: number, r: number) => {
        const g = new THREE.ExtrudeGeometry(outline(w / 2 - RIM, 0.5 - RIM, r - RIM), { depth: d - 2 * BEV, bevelEnabled: true, bevelThickness: BEV, bevelSize: RIM, bevelSegments: 5, curveSegments: 1 });
        g.translate(0, 0, -(d - 2 * BEV) / 2); return g;
      };
      const body = new THREE.Mesh(bodyGeo(PW, PD, 0.1), [back, metal]);
      dev.add(body);
      // the full-width camera plateau across the top of the back
      const plateauGeo = (pw: number, ph: number, r: number) => {
        const g = new THREE.ExtrudeGeometry(outline(pw / 2 - 0.003, ph / 2 - 0.003, r - 0.003), { depth: 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 3, curveSegments: 1 });
        g.translate(0, 0, -0.003); return g;
      };
      const bump = new THREE.Mesh(plateauGeo(PW - 0.03, 0.235, 0.085), plateauMat); dev.add(bump);
      const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x0c0a09, metalness: 0.3, roughness: 0.06, clearcoat: 1 });
      const ringMat = new THREE.MeshPhysicalMaterial({ color: 0x8d5a3c, metalness: 0.95, roughness: 0.25 });
      const lensGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.012, 40), ringGeo = new THREE.TorusGeometry(0.039, 0.0045, 10, 40);
      // three lenses in a triangle, on the left when you look at the back (+x here, as the back faces -z)
      const lenses = [[0.15, 0.048], [0.15, -0.052], [0.075, -0.002]].map(([x, y]) => {
        const g = new THREE.Group();
        const l = new THREE.Mesh(lensGeo, lensMat); l.rotation.x = Math.PI / 2; g.add(l);
        const r = new THREE.Mesh(ringGeo, ringMat); r.position.z = -0.006; g.add(r);
        g.userData = { x, y }; dev.add(g); return g;
      });
      // flash and LiDAR on the right, seen from the back
      const dotGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.006, 24);
      const flashMat = new THREE.MeshPhysicalMaterial({ color: 0xf6ead9, roughness: 0.3, transmission: 0.2 });
      const dots = [[-0.15, 0.05, flashMat], [-0.15, -0.05, lensMat]].map(([x, y, mat]) => {
        const d = new THREE.Mesh(dotGeo, mat as THREE.Material); d.rotation.x = Math.PI / 2; d.userData = { x, y }; dev.add(d); return d;
      });
      // left: Action button + volume up/down; right: side button + Camera Control (darker, flush)
      const camCtrl = new THREE.MeshPhysicalMaterial({ color: 0x5a3a28, metalness: 0.6, roughness: 0.15, clearcoat: 1 });
      const btns = ([[-1, 0.3, 0.045, metal], [-1, 0.2, 0.075, metal], [-1, 0.105, 0.075, metal], [1, 0.2, 0.1, metal], [1, -0.07, 0.068, camCtrl]] as const).map(([sx, y, len, mat]) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.008, len, 0.022), mat); b.userData = { sx, y }; dev.add(b); return b;
      });
      const blank = new THREE.DataTexture(new Uint8Array([244, 236, 225, 255]), 1, 1); blank.needsUpdate = true;
      const smat = new THREE.ShaderMaterial({
        vertexShader: SCREEN_VERT, fragmentShader: SCREEN_FRAG,
        uniforms: {
          tA: { value: blank }, tB: { value: blank }, uMix: { value: 0 }, uGlare: { value: 0 }, uSize: { value: new THREE.Vector2(0.47, 0.985) },
          uRad: { value: 0.1 }, uBez: { value: 0.0085 }, uRim: { value: 0.0042 }, uTab: { value: 0 }, uAA: { value: 0.46 }, uAB: { value: 0.46 },
        },
      });
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), smat);
      dev.add(screen);
      scene.add(dev);

      let builtM = -1;
      const shape = (m: number) => {
        if (Math.abs(m - builtM) < 0.004) return;
        builtM = m;
        const w = PW + (1.42 - PW) * m, d = PD - 0.006 * m, r = 0.1 - 0.012 * m;
        body.geometry.dispose(); body.geometry = bodyGeo(w, d, r);
        // plateau: full width on the phone, a small square module on the tablet
        const pw = (PW - 0.03) * (1 - m) + 0.12 * m, ph = 0.235 * (1 - m) + 0.12 * m;
        bump.geometry.dispose(); bump.geometry = plateauGeo(pw, ph, Math.min(0.1 - 0.0165 - 0.04 * m, ph / 2 - 0.001));
        bump.position.set((w / 2 - 0.1) * m, 0.5 - 0.016 - ph / 2, -d / 2 - 0.006);
        lenses.forEach((l, i) => {
          l.scale.setScalar(Math.max(0.001, i === 0 ? 1 : 1 - m));
          l.position.set(bump.position.x + l.userData.x * (1 - m), bump.position.y + l.userData.y * (1 - m), -d / 2 - 0.018);
        });
        dots.forEach((o) => { o.scale.setScalar(Math.max(0.001, 1 - m)); o.position.set(bump.position.x + o.userData.x, bump.position.y + o.userData.y, -d / 2 - 0.014); });
        btns.forEach((b) => b.position.set(b.userData.sx * (w / 2 + 0.002), b.userData.y, 0));
        // the glass plane is exactly the body outline; the shader insets glass, bezel and screen from it
        screen.scale.set(w, 1, 1); screen.position.z = d / 2 + 0.0006;
        smat.uniforms.uSize.value.set(w, 1);
        smat.uniforms.uRad.value = r;
        smat.uniforms.uRim.value = RIM;
        smat.uniforms.uBez.value = 0.0085 + 0.022 * m;
        smat.uniforms.uTab.value = m;
      };
      shape(0);

      // soft shadow on the page behind it
      const shc = document.createElement("canvas"); shc.width = shc.height = 128;
      const sg = shc.getContext("2d")!; const gr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, "rgba(60,30,10,.55)"); gr.addColorStop(1, "rgba(60,30,10,0)"); sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shc), transparent: true, depthWrite: false }));
      scene.add(shadow);

      // ---- the copper cable: a verlet rope hanging from the port ----
      const N = 34;
      const rope = Array.from({ length: N }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
      let ropeInit = false;
      const ropePos = new Float32Array(N * 2 * 3), ropeCol = new Float32Array(N * 2 * 4);
      const ropeIdx: number[] = [];
      for (let i = 0; i < N - 1; i++) { const a = i * 2; ropeIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const ropeGeo = new THREE.BufferGeometry();
      ropeGeo.setAttribute("position", new THREE.BufferAttribute(ropePos, 3));
      ropeGeo.setAttribute("color", new THREE.BufferAttribute(ropeCol, 4));
      ropeGeo.setIndex(ropeIdx);
      const ropeMesh = new THREE.Mesh(ropeGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      ropeMesh.frustumCulled = false; ropeMesh.renderOrder = -1;
      scene.add(ropeMesh);
      const port = new THREE.Vector3();

      // ---- screens: drawn on canvases, kept in a small cache ----
      const rtl = html.dir === "rtl";
      const probe = document.createElement("span"); probe.style.cssText = "position:absolute;visibility:hidden"; document.body.appendChild(probe);
      const fam = (v: string) => { probe.style.fontFamily = `var(${v})`; return getComputedStyle(probe).fontFamily || "sans-serif"; };
      const fonts = { display: fam("--font-display"), body: fam("--font-body"), serif: fam("--font-serif") };
      probe.remove();
      const texs = new Map<string, THREE.Texture | null>();
      const scaleFor = (el: HTMLElement) => (el.hasAttribute("data-phone-fill") ? 3 : fine ? 2 : 1.5);
      const idOf = (k: string, el: HTMLElement) => k + "|" + (el.dataset.phoneT1 ?? "") + "|" + scaleFor(el);
      const getTex = (k: string, el: HTMLElement) => {
        const id = idOf(k, el);
        if (texs.has(id)) { const t = texs.get(id)!; texs.delete(id); texs.set(id, t); return t ?? null; }
        texs.set(id, null);
        drawScreen(k, { rtl, ...fonts, t1: el.dataset.phoneT1 ?? "", t2: el.dataset.phoneT2 ?? "", title: el.dataset.phoneTitle ?? "" }, scaleFor(el)).then((cv) => {
          if (disposed) return;
          const t = new THREE.CanvasTexture(cv);
          t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
          t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
          t.userData = { aspect: cv.width / cv.height };
          texs.set(id, t);
          // keep at most 10 screens in memory
          for (const [kk, tt] of texs) {
            if (texs.size <= 10) break;
            if (tt && tt !== smat.uniforms.tA.value && tt !== smat.uniforms.tB.value) { tt.dispose(); texs.delete(kk); }
          }
        });
        return null;
      };
      let shown = "", wanted = "", mixT = 1;
      const asp = (t: THREE.Texture) => (t.userData?.aspect as number) ?? 0.46;
      const want = (k: string, el: HTMLElement) => {
        const id = idOf(k, el);
        const t = getTex(k, el);
        if (!t || id === shown || id === wanted) return;
        if (mixT < 1) { smat.uniforms.tA.value = smat.uniforms.tB.value; smat.uniforms.uAA.value = smat.uniforms.uAB.value; }
        wanted = id; smat.uniforms.tB.value = t; smat.uniforms.uAB.value = asp(t); mixT = 0;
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
      const keyFor = (k: string, tablet: boolean) => (tablet ? k.replace(/^project:/, "web:").replace(/^img:/, "webimg:") : k);
      const read = (el: HTMLElement): Stop | null => {
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        let k = el.dataset.phone;
        if (!k) return null;
        const scope = (el.closest("[data-phone-scope]") ?? el.closest("section,footer") ?? el) as HTMLElement;
        const sr = scope.getBoundingClientRect();
        const c = sr.height > H ? clamp(H / 2, sr.top + H / 2, sr.bottom - H / 2) : sr.top + sr.height / 2;
        const rot = (el.dataset.phoneR ?? "0,-18,0").split(",").map(Number) as [number, number, number];
        if (rtl) { rot[1] = -rot[1]; rot[2] = -rot[2]; }
        if (k.startsWith("project:") && k.split(":").length === 2) k += ":" + stageOf(el);
        const tablet = el.dataset.phoneDevice === "tablet";
        // fill: big enough that the screen covers the viewport (0.452 x 0.975 of the phone's height is screen)
        const fill = el.hasAttribute("data-phone-fill");
        const s = fill ? Math.max(W / (0.452 * H), 1 / 0.975) * 1.06 : parseFloat((W < 768 && el.dataset.phoneSm) || el.dataset.phoneS || ".46");
        return { el, x: r.left + r.width / 2, y: r.top + r.height / 2, c, s, r: rot, spin: el.hasAttribute("data-phone-spin"), key: keyFor(k, tablet), dev: tablet ? 1 : 0, fill };
      };

      // current pose, damped toward the target
      const cur = { x: W / 2, y: H * 0.5, s: 0, rx: 0, ry: 0, rz: 0, m: 0 };
      let mx = 0, my = 0, cmx = 0, cmy = 0, follow = 0, lastY = window.scrollY, vel = 0, last = performance.now(), raf = 0, intro = 0;
      let started = !html.classList.contains("pl");
      const go = () => { started = true; };
      window.addEventListener("intro:start", go, { once: true });
      const onMove = (e: PointerEvent) => { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; };
      if (fine) window.addEventListener("pointermove", onMove, { passive: true });
      const outBack = (t: number) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        const y = window.scrollY;
        vel += (clamp((y - lastY) / 60, -1, 1) - vel) * 0.1; lastY = y;
        html.style.setProperty("--vel", vel.toFixed(3));
        cmx += (mx - cmx) * 0.06; cmy += (my - cmy) * 0.06;

        const list = stops.map(read).filter((s): s is Stop => !!s);
        let tx = W / 2, ty = H * 1.4, ts = 0, trx = 0, tryy = 0, trz = 0, tm = cur.m, fillAmt = 0, k = "", kel: HTMLElement | null = null;
        if (list.length && started) {
          let i = -1;
          list.forEach((s, n) => { if (s.c <= H / 2 + 0.5) i = n; });
          const a = list[Math.max(0, i)], b = list[Math.min(list.length - 1, i + 1)];
          const t = i < 0 || a === b ? 0 : clamp((H / 2 - a.c) / (b.c - a.c));
          const e = sm(0.18, 0.82, t);
          const arc = Math.sin(e * Math.PI);
          const spin = b.spin && a.s < 1.5;
          const dir = b.x < a.x ? -1 : 1;
          tx = a.x + (b.x - a.x) * e;
          ty = a.y + (b.y - a.y) * e - arc * H * 0.07;
          ts = (a.s + (b.s - a.s) * e) * (1 + arc * 0.1);
          trx = a.r[0] + (b.r[0] - a.r[0]) * e;
          tryy = a.r[1] + (b.r[1] - a.r[1]) * e + (spin ? e * 360 * dir : 0);
          trz = a.r[2] + (b.r[2] - a.r[2]) * e - arc * 8 * dir;
          if (spin && e >= 0.999) tryy -= 360 * dir;
          tm = a.dev + (b.dev - a.dev) * sm(0.2, 0.8, e);
          fillAmt = (a.fill ? 1 - e : 0) + (b.fill ? e : 0);
          const near = e < 0.5 ? a : b; k = near.key; kel = near.el;
        }
        // the work list preview wins while you hover a row
        const f = document.querySelector<HTMLElement>("[data-phone-follow][data-active='1']");
        follow += ((f ? 1 : 0) - follow) * 0.12;
        if (f && follow > 0.01) {
          const r = f.getBoundingClientRect();
          const tab = f.dataset.phoneDevice === "tablet";
          tx += (r.left + r.width / 2 - tx) * follow; ty += (r.top + r.height / 2 - ty) * follow;
          ts += (parseFloat(f.dataset.phoneS ?? ".34") * (tab ? 0.62 : 1) - ts) * follow;
          tryy += (-14 + cmx * 40 - tryy) * follow; trx += (6 - trx) * follow; trz += (-6 + vel * 20 - trz) * follow;
          tm += ((tab ? 1 : 0) - tm) * follow;
          if (follow > 0.5 && f.dataset.phone) { k = keyFor(f.dataset.phone, tab); kel = f; }
        }
        fillAmt *= 1 - follow; // a following phone (tunnel, work list) is never filling the screen
        if (k && kel) want(k, kel);
        if (k !== hitKey) {
          hitKey = k;
          const ar = html.lang === "ar";
          const slug = /^(project|web):/.test(k) ? k.split(":")[1] : "";
          const p = slug ? getProject(slug) : undefined;
          if (p) {
            hit.dataset.mode = "project"; hit.removeAttribute("data-ink-skip");
            hit.href = `/${html.lang || "en"}/work/${slug}`;
            tip.textContent = (ar ? "افتح " : "Open ") + (ar && p.titleAr ? p.titleAr : p.title) + " ↗";
          } else {
            hit.dataset.mode = "contact"; hit.setAttribute("data-ink-skip", "always"); hit.href = "#contact";
            tip.textContent = ar ? "تواصل معي ✉" : "Contact me ✉";
          }
          hit.setAttribute("aria-label", tip.textContent);
        }
        if (mixT < 1) {
          mixT = Math.min(1, mixT + dt / 0.75);
          smat.uniforms.uMix.value = mixT * mixT * (3 - 2 * mixT);
          if (mixT >= 1) { smat.uniforms.tA.value = smat.uniforms.tB.value; smat.uniforms.uAA.value = smat.uniforms.uAB.value; smat.uniforms.uMix.value = 0; shown = wanted; }
        }

        // cursor tilt + idle float (calmer when filling the screen)
        const time = now / 1000, calm = 1 - clamp(fillAmt);
        trx += (cmy * 14 + Math.sin(time * 0.9) * 1.5) * calm; tryy += cmx * 22 * calm; trz += Math.sin(time * 0.7) * 1.2 * calm;
        ty += Math.sin(time * 1.1) * 6 * calm;
        // unwrap so a spin settles the short way round
        while (tryy - cur.ry > 180) cur.ry += 360;
        while (cur.ry - tryy > 180) cur.ry -= 360;
        const kk = 1 - Math.pow(1 - 0.12, dt * 60), kr = 1 - Math.pow(1 - 0.09, dt * 60);
        cur.x += (tx - cur.x) * kk; cur.y += (ty - cur.y) * kk; cur.s += (ts - cur.s) * kk;
        cur.rx += (trx - cur.rx) * kr; cur.ry += (tryy - cur.ry) * kr; cur.rz += (trz - cur.rz) * kr;
        cur.m += (tm - cur.m) * (1 - Math.pow(1 - 0.08, dt * 60));
        const m = cur.m < 0.003 ? 0 : cur.m > 0.997 ? 1 : cur.m;
        shape(m);

        // entrance: it spins in and pops to size the first time it appears
        if (started && ts > 0) intro = Math.min(1, intro + dt / 1.6);
        const ie = outBack(intro), spinIn = (1 - (1 - Math.pow(1 - intro, 3))) * -540;

        const hpx = cur.s * H * Math.max(0, ie);
        dev.visible = shadow.visible = hpx > 4;
        dev.position.set(cur.x - W / 2, H / 2 - cur.y, 0);
        dev.scale.setScalar(Math.max(hpx, 0.001));
        dev.rotation.set(cur.rx * deg, (cur.ry + spinIn) * deg, cur.rz * deg);
        smat.uniforms.uGlare.value = Math.sin((cur.ry + spinIn) * deg) * 0.6 + cmx * 0.3;
        lamp.position.set(mx * W, -my * H, hpx * 1.2 + 200);
        lamp.intensity = fine ? 1.6 : 0;
        // the shadow falls down-right on the page and fades when the phone is huge (zooming through)
        const wpx = hpx * (PW + (1.42 - PW) * m);
        shadow.position.set(cur.x - W / 2 + hpx * 0.06, H / 2 - cur.y - hpx * 0.08, -hpx * 0.6);
        shadow.scale.set(wpx * 1.8, hpx * 1.15, 1);
        (shadow.material as THREE.MeshBasicMaterial).opacity = clamp(1.4 - cur.s) * 0.8;

        // cable: pinned at the bottom port, swinging under gravity; hidden while zooming through
        port.set(0, -0.5, 0); dev.localToWorld(port);
        const px = port.x + W / 2, py = H / 2 - port.y;
        const len = Math.min(hpx * (fine ? 0.75 : 0.4), H * (fine ? 0.36 : 0.14)), seg = len / (N - 1);
        if (!ropeInit && hpx > 4) { rope.forEach((p, i) => { p.x = p.px = px; p.y = p.py = py + i * seg; }); ropeInit = true; }
        const g = 2600 * dt * dt;
        for (let i = 1; i < N; i++) {
          const p = rope[i]; const vx = (p.x - p.px) * 0.975, vy = (p.y - p.py) * 0.975;
          p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g;
        }
        rope[0].x = px; rope[0].y = py;
        for (let it = 0; it < 10; it++) {
          for (let i = 1; i < N; i++) {
            const a = rope[i - 1], b = rope[i]; const dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1e-4;
            const diff = (d - seg) / d;
            if (i === 1) { b.x -= dx * diff; b.y -= dy * diff; }
            else { a.x += dx * diff * 0.5; a.y += dy * diff * 0.5; b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5; }
          }
          rope[0].x = px; rope[0].y = py;
        }
        const ropeA = clamp(1.3 - cur.s) * clamp(hpx / 60) * (1 - clamp(fillAmt * 2));
        const wide = Math.max(1.6, Math.min(3, hpx / 220));
        for (let i = 0; i < N; i++) {
          const p = rope[i], q = rope[Math.min(N - 1, i + 1)], o = rope[Math.max(0, i - 1)];
          let nx = -(q.y - o.y), ny = q.x - o.x; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
          const w = wide * (1 - (i / N) * 0.35);
          const wx = p.x - W / 2, wy = H / 2 - p.y;
          ropePos.set([wx + nx * w, wy - ny * w, -8, wx - nx * w, wy + ny * w, -8], i * 6);
          const al = ropeA * (1 - Math.pow(i / (N - 1), 3) * 0.9);
          const sh = 0.85 + 0.15 * Math.sin(i * 0.5);
          ropeCol.set([0.6 * sh, 0.31 * sh, 0.13 * sh, al, 0.72 * sh, 0.4 * sh, 0.18 * sh, al], i * 8);
        }
        ropeGeo.attributes.position.needsUpdate = true; ropeGeo.attributes.color.needsUpdate = true;
        ropeMesh.visible = ropeA > 0.01;

        // keep the click target on the phone; off while it is tiny, filling the screen or off screen
        const bw = wpx * Math.max(0.35, Math.abs(Math.cos((cur.ry + spinIn) * deg))) * 0.92, bh = hpx * 0.94;
        const onScreen = cur.y + bh / 2 > 0 && cur.y - bh / 2 < H && cur.x + bw / 2 > 0 && cur.x - bw / 2 < W;
        const clickable = dev.visible && hpx > 60 && fillAmt < 0.2 && onScreen && ie > 0.9;
        if (hit.hidden === clickable) hit.hidden = !clickable;
        if (clickable) {
          hit.style.transform = `translate3d(${(cur.x - bw / 2).toFixed(1)}px, ${(cur.y - bh / 2).toFixed(1)}px, 0)`;
          hit.style.width = `${bw.toFixed(0)}px`; hit.style.height = `${bh.toFixed(0)}px`;
        }

        renderer.render(scene, cam);
      };
      raf = requestAnimationFrame(frame);

      cleanup = () => {
        cancelAnimationFrame(raf); mo.disconnect();
        window.removeEventListener("resize", size); window.removeEventListener("pointermove", onMove); window.removeEventListener("intro:start", go);
        html.classList.remove("has-phone"); html.style.removeProperty("--vel"); hit.remove();
        texs.forEach((t) => t?.dispose()); ropeGeo.dispose(); renderer.dispose(); pmrem.dispose(); canvas.remove();
      };
    });
    return () => { disposed = true; cleanup(); };
  }, []);
  return null;
}
