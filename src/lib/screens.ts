// Screens for the travelling phone, drawn on a canvas so they stay sharp, match the site's type and work in
// Arabic. A key says what to draw:
//   hero | statement | index | contact | about | gallery
//   project:<slug>:<0|1|2>   the project's sketch / wireframe / final, on its accent colour
//   img:<url>                any image, cover-fitted under a status bar
export const SW = 600, SH = 1300;
// tablet (landscape) screens
export const TW = 1400, TH = 980;

const ACCENT: Record<string, string> = {
  "dr-nutrition": "#6B2FA0", eshaar: "#3B5BDB", "join-me": "#C8782A", telecare: "#2F6FB0", "trip-tick": "#1D8A7A",
};
const PAPER = "#F4ECE1", INK = "#1a1310", COPPER = "#9a4f22";

const imgs = new Map<string, Promise<HTMLImageElement | null>>();
export const loadImg = (src: string) => {
  if (!imgs.has(src)) imgs.set(src, new Promise((res) => {
    const i = new Image(); i.decoding = "async"; i.onload = () => res(i); i.onerror = () => res(null); i.src = src;
  }));
  return imgs.get(src)!;
};

type Opts = { rtl: boolean; display: string; body: string; serif: string; t1: string; t2: string; title: string };

function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function cover(c: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number, alignTop = false) {
  const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s;
  c.drawImage(img, x + (w - iw) / 2, alignTop ? y : y + (h - ih) / 2, iw, ih);
}
function wrap(c: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number, lines = 6) {
  const words = text.split(" "); let line = "", n = 0;
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (c.measureText(t).width > max && line) { c.fillText(line, x, y + n * lh); line = w; if (++n >= lines) return n; }
    else line = t;
  }
  c.fillText(line, x, y + n * lh); return n + 1;
}
function status(c: CanvasRenderingContext2D, o: Opts, color: string) {
  c.fillStyle = color; c.font = `600 26px ${o.body}`; c.textAlign = "left"; c.direction = "ltr";
  c.fillText("9:41", 58, 74);
  // signal, wifi, battery
  for (let i = 0; i < 4; i++) c.fillRect(440 + i * 11, 66 - i * 5, 7, 8 + i * 5);
  c.strokeStyle = color; c.lineWidth = 2.5; rr(c, 494, 52, 46, 24, 7); c.stroke(); c.fillRect(498, 56, 32, 16);
}
function chips(c: CanvasRenderingContext2D, o: Opts, labels: string[], active: number, y: number, on: string, off: string, fg: string) {
  c.font = `600 24px ${o.body}`; c.direction = o.rtl ? "rtl" : "ltr"; c.textAlign = "center";
  const ws = labels.map((l) => c.measureText(l).width + 44), gap = 12, total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
  let x = (SW - total) / 2;
  const order = o.rtl ? [...labels.keys()].reverse() : [...labels.keys()];
  order.forEach((k) => {
    const w = ws[k];
    rr(c, x, y, w, 52, 26); c.fillStyle = k === active ? on : off; c.fill();
    c.fillStyle = k === active ? (on === PAPER ? INK : PAPER) : fg; c.fillText(labels[k], x + w / 2, y + 35);
    x += w + gap;
  });
}
function thread(c: CanvasRenderingContext2D, pts: number[], w = 4) {
  c.strokeStyle = COPPER; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 6) c.bezierCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5]);
  c.stroke();
}

// a website in a browser window, for the tablet: web:<slug>:<stage> or webimg:<url>
async function drawWeb(key: string, o: Opts, sc: number): Promise<HTMLCanvasElement> {
  const cv = document.createElement("canvas"); cv.width = TW * sc; cv.height = TH * sc;
  const c = cv.getContext("2d")!; c.scale(sc, sc); c.imageSmoothingQuality = "high";
  const [kind, a, b] = key.split(":");
  const accent = ACCENT[a] ?? COPPER;
  c.fillStyle = "#f7f3ee"; c.fillRect(0, 0, TW, TH);
  // browser bar
  c.fillStyle = "#ece4d8"; c.fillRect(0, 0, TW, 74);
  ["#e2786a", "#e8b65c", "#7fbf6a"].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(40 + i * 30, 37, 9, 0, Math.PI * 2); c.fill(); });
  rr(c, 380, 18, TW - 760, 38, 19); c.fillStyle = "#f9f6f1"; c.fill();
  c.fillStyle = "rgba(26,19,16,.55)"; c.font = `500 20px ${o.body}`; c.textAlign = "center"; c.direction = "ltr";
  c.fillText(kind === "web" ? (o.title || a) : "", TW / 2, 44);
  const src = kind === "web" ? `/img/station/${a}-${["sketch", "wire", "final"][Number(b) || 0]}.webp` : key.slice(key.indexOf(":") + 1);
  const img = await loadImg(src);
  c.save(); c.beginPath(); c.rect(0, 74, TW, TH - 74); c.clip();
  if (img) cover(c, img, 0, 74, TW, TH - 74, true);
  c.restore();
  if (kind === "web") {
    const stageLabels = o.rtl ? ["سكتش", "وايرفريم", "نهائي"] : ["Sketch", "Wireframe", "Final"];
    c.save(); c.translate(0, 0);
    const g = c.createLinearGradient(0, TH - 150, 0, TH); g.addColorStop(0, "rgba(20,12,8,0)"); g.addColorStop(1, "rgba(20,12,8,.55)");
    c.fillStyle = g; c.fillRect(0, TH - 150, TW, 150);
    c.restore();
    c.save(); c.scale(1.1, 1.1); chips(c, o, stageLabels, Number(b) || 0, (TH - 90) / 1.1, accent, "rgba(244,236,225,.8)", INK); c.restore();
  }
  return cv;
}

export async function drawScreen(key: string, o: Opts, sc = 2): Promise<HTMLCanvasElement> {
  if (key.startsWith("web")) return drawWeb(key, o, sc);
  const cv = document.createElement("canvas"); cv.width = SW * sc; cv.height = SH * sc;
  const c = cv.getContext("2d")!; c.scale(sc, sc); c.imageSmoothingQuality = "high";
  const ax = o.rtl ? SW - 58 : 58, align: CanvasTextAlign = o.rtl ? "right" : "left";
  const dir: CanvasDirection = o.rtl ? "rtl" : "ltr";
  const [kind, a, b] = key.split(":");
  const stageLabels = o.rtl ? ["سكتش", "وايرفريم", "نهائي"] : ["Sketch", "Wireframe", "Final"];

  if (kind === "project") {
    const accent = ACCENT[a] ?? COPPER, stage = Number(b) || 0;
    const g = c.createLinearGradient(0, 0, SW, SH); g.addColorStop(0, accent); g.addColorStop(1, "#140c08");
    c.fillStyle = g; c.fillRect(0, 0, SW, SH);
    status(c, o, PAPER);
    c.fillStyle = "rgba(244,236,225,.7)"; c.font = `600 24px ${o.body}`; c.textAlign = align; c.direction = dir;
    c.fillText(stageLabels[stage].toUpperCase(), ax, 160);
    c.fillStyle = PAPER; c.font = `800 76px ${o.display}`;
    wrap(c, o.title || a, ax, 240, SW - 116, 78, 2);
    const img = await loadImg(`/img/station/${a}-${["sketch", "wire", "final"][stage]}.webp`);
    c.save(); rr(c, 40, 330, SW - 80, 800, 34); c.clip(); c.fillStyle = PAPER; c.fillRect(40, 330, SW - 80, 800);
    if (img) cover(c, img, 40, 330, SW - 80, 800, true);
    c.restore();
    chips(c, o, stageLabels, stage, 1170, PAPER, "rgba(244,236,225,.14)", PAPER);
    return cv;
  }

  if (kind === "img") {
    const img = await loadImg(key.slice(4));
    c.fillStyle = "#e9dfd1"; c.fillRect(0, 0, SW, SH);
    if (img) cover(c, img, 0, 0, SW, SH, true);
    const g = c.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, "rgba(20,12,8,.45)"); g.addColorStop(1, "rgba(20,12,8,0)");
    c.fillStyle = g; c.fillRect(0, 0, SW, 150); status(c, o, PAPER);
    return cv;
  }

  if (kind === "contact") {
    c.fillStyle = INK; c.fillRect(0, 0, SW, SH); status(c, o, PAPER);
    c.textAlign = align; c.direction = dir;
    c.fillStyle = "#F2B37A"; c.font = `600 26px ${o.body}`; c.fillText(o.t2.toUpperCase(), ax, 200);
    c.fillStyle = PAPER; c.font = `800 96px ${o.display}`; wrap(c, o.t1, ax, 300, SW - 116, 96, 3);
    // a small month with one day booked
    const gx = 58, gy = 620, cell = (SW - 116) / 7;
    c.font = `500 22px ${o.body}`; c.textAlign = "center"; c.direction = "ltr";
    for (let i = 0; i < 28; i++) {
      const x = gx + (i % 7) * cell + cell / 2, y = gy + Math.floor(i / 7) * 74;
      if (i === 17) { c.fillStyle = COPPER; c.beginPath(); c.arc(x, y - 8, 30, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = i === 17 ? PAPER : i < 9 ? "rgba(244,236,225,.25)" : "rgba(244,236,225,.75)";
      c.fillText(String(i + 1), x, y);
    }
    rr(c, 58, 1010, SW - 116, 100, 50); c.fillStyle = "#F2B37A"; c.fill();
    c.fillStyle = INK; c.font = `700 32px ${o.body}`; c.textAlign = "center"; c.direction = dir;
    c.fillText(o.rtl ? "احجز مكالمة" : "Book a call", SW / 2, 1072);
    c.fillStyle = "rgba(244,236,225,.6)"; c.font = `500 22px ${o.body}`; c.direction = "ltr"; c.fillText("mhamad.alshame2134@gmail.com", SW / 2, 1170);
    return cv;
  }

  // paper screens
  c.fillStyle = PAPER; c.fillRect(0, 0, SW, SH);
  c.globalAlpha = .05; c.fillStyle = INK;
  for (let i = 0; i < 900; i++) c.fillRect((i * 97) % SW, (i * 211) % SH, 2, 2);
  c.globalAlpha = 1; status(c, o, INK);

  if (kind === "hero") {
    c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(SW / 2, 250, 64, 0, Math.PI * 2); c.stroke();
    c.fillStyle = INK; c.font = `italic 400 58px ${o.serif}`; c.textAlign = "center"; c.direction = "ltr"; c.fillText("ma", SW / 2, 268);
    thread(c, [-20, 520, 160, 380, 460, 700, 620, 560], 4);
    c.fillStyle = INK; c.direction = dir;
    const [f, ...r] = o.t1.split(" ");
    let fs = 92; c.font = `800 ${fs}px ${o.display}`;
    while (fs > 40 && Math.max(c.measureText(f).width, c.measureText(r.join(" ")).width) > SW - 100) { fs -= 4; c.font = `800 ${fs}px ${o.display}`; }
    c.fillText(f, SW / 2, 600); c.lineWidth = 2; c.strokeStyle = INK; c.strokeText(r.join(" "), SW / 2, 600 + fs * 1.05);
    c.fillStyle = COPPER; c.font = `italic 400 44px ${o.serif}`; c.fillText(o.t2, SW / 2, 820);
    rr(c, 150, 1080, SW - 300, 76, 38); c.fillStyle = INK; c.fill();
    c.fillStyle = PAPER; c.font = `600 26px ${o.body}`; c.fillText(o.rtl ? "اتبع الخيط ↓" : "Follow the thread ↓", SW / 2, 1128);
    return cv;
  }
  if (kind === "statement") {
    c.textAlign = align; c.direction = dir; c.fillStyle = INK; c.font = `800 64px ${o.display}`;
    const n = wrap(c, o.t1, ax, 260, SW - 116, 70, 7);
    thread(c, [40, 300 + n * 70, 200, 260 + n * 70, 380, 380 + n * 70, 560, 320 + n * 70], 5);
    chips(c, o, stageLabels, 0, 1120, INK, "rgba(26,19,16,.08)", INK);
    return cv;
  }
  if (kind === "about") {
    const img = await loadImg("/img/me/about.webp");
    c.fillStyle = "#ebdfcf"; rr(c, 40, 150, SW - 80, 860, 34); c.fill();
    if (img) { c.save(); rr(c, 40, 150, SW - 80, 860, 34); c.clip(); const s = 820 / img.height; c.drawImage(img, SW / 2 - (img.width * s) / 2, 190, img.width * s, img.height * s); c.restore(); }
    c.textAlign = align; c.direction = dir; c.fillStyle = INK; c.font = `800 60px ${o.display}`; c.fillText(o.t1, ax, 1110);
    c.fillStyle = COPPER; c.font = `italic 400 36px ${o.serif}`; c.fillText(o.t2, ax, 1170);
    return cv;
  }
  // index / gallery / anything else: a list of work
  c.textAlign = align; c.direction = dir; c.fillStyle = INK; c.font = `800 80px ${o.display}`; c.fillText(o.t1 || "Work", ax, 230);
  c.fillStyle = "rgba(26,19,16,.55)"; c.font = `500 26px ${o.body}`; c.fillText(o.t2, ax, 280);
  for (let i = 0; i < 9; i++) {
    const y = 360 + i * 92;
    c.fillStyle = "rgba(26,19,16,.12)"; c.fillRect(58, y + 58, SW - 116, 2);
    c.fillStyle = i === 2 ? COPPER : INK; c.globalAlpha = i === 2 ? 1 : .8;
    rr(c, o.rtl ? SW - 58 - (180 + (i * 53) % 160) : 58, y + 14, 180 + (i * 53) % 160, 22, 11); c.fill();
    c.globalAlpha = .25; rr(c, o.rtl ? 58 : SW - 58 - 90, y + 16, 90, 18, 9); c.fill(); c.globalAlpha = 1;
  }
  return cv;
}
