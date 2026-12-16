/* The AR layer. One rule: only one thing holds the camera at a time.
   The scanner starts the camera; leaving the scanner STOPS it (releasing the
   camera), so Compare with Ammi can open its own stream on any phone. */
import { masala, RECIPE, type Settings } from "./data";

type Events = { onReady?: () => void; onError?: () => void; onFound?: () => void; onLost?: () => void; onStatus?: (s: string) => void };

let events: Events = {};
let loading: Promise<void> | null = null;

const SCENE = `
<a-scene id="km-scene" embedded
  mindar-image="imageTargetSrc: ./targets.mind; autoStart: false; maxTrack: 1; uiScanning: no; uiLoading: no; uiError: no; filterMinCF: 0.0001; filterBeta: 0.001"
  color-space="sRGB" renderer="colorManagement: true" vr-mode-ui="enabled: false" device-orientation-permission-ui="enabled: false">
  <a-assets><canvas id="km-fill" width="512" height="${Math.round(512 * 6.3 / 4.4)}"></canvas></a-assets>
  <a-camera position="0 0 0" look-controls="enabled: false"></a-camera>
  <a-entity id="km-target" mindar-image-target="targetIndex: 0">
    <a-plane id="km-fill-plane" position="0 0 0.01" width="1" height="${(6.3 / 4.4).toFixed(3)}" material="shader: flat; src: #km-fill; transparent: true"></a-plane>
  </a-entity>
</a-scene>`;

function script(src: string) {
  return new Promise<void>((res, rej) => {
    const el = document.createElement("script");
    el.src = src; el.onload = () => res(); el.onerror = () => rej(new Error("Couldn't load " + src));
    document.head.appendChild(el);
  });
}

/** Load A-Frame and MindAR only when someone wants the camera, then add the scene. */
export function loadAr() {
  if (!loading) {
    loading = (async () => {
      events.onStatus?.("Loading the AR engine…");
      await script("lib/aframe-1.5.0.min.js");
      await script("lib/mindar-image-aframe-1.2.5.prod.js");
      const host = document.getElementById("km-ar")!;
      host.insertAdjacentHTML("beforeend", SCENE);
      const sc = scene();
      if (!sc.hasLoaded) await new Promise<void>((r) => sc.addEventListener("loaded", () => r(), { once: true }));
    })();
    loading.catch(() => { loading = null; });
  }
  return loading;
}
let running = false;
let wanted = false;
let wired = false;

const scene = () => document.querySelector("a-scene") as any;
const system = () => scene()?.systems?.["mindar-image-system"];

export function setArEvents(e: Events) { events = e; }
export const isArRunning = () => running;

function wire() {
  if (wired) return;
  const sc = scene();
  const target = document.getElementById("km-target");
  if (!sc || !target) return;
  wired = true;
  sc.addEventListener("arReady", () => events.onReady?.());
  sc.addEventListener("arError", () => { running = false; events.onError?.(); });
  target.addEventListener("targetFound", () => events.onFound?.());
  target.addEventListener("targetLost", () => events.onLost?.());
}

/** Start the camera and tracking. Waits for the AR engine if it is still loading. */
export async function startAr(waited = 0) {
  wanted = true;
  try { await loadAr(); } catch (e: any) { events.onStatus?.(e.message + ". Check your connection and try again."); return; }
  if (!wanted) return; // closed before the engine finished loading
  const sys = system();
  if (!sys) {
    if (waited >= 20) { events.onStatus?.("Couldn't load the AR engine. Check your connection and reload."); return; }
    events.onStatus?.("Loading the AR engine…");
    setTimeout(() => { if (wanted) startAr(waited + 0.5); }, 500);
    return;
  }
  wire();
  if (running) return;
  events.onStatus?.("Asking for the camera…");
  try { sys.start(); running = true; } catch (e: any) { events.onStatus?.("Couldn't start: " + e.message); }
}

/** Stop tracking and release the camera completely. */
export function stopAr() {
  wanted = false;
  if (!running) return;
  try { system()?.stop(); } catch { /* already stopped */ }
  // MindAR only fires targetFound when the target goes from hidden to seen.
  // Hide it now, or a box that was in view when we stopped is never "found" again.
  const t = (document.getElementById("km-target") as any)?.object3D;
  if (t) t.visible = false;
  running = false;
}

/* ---------- The overlay drawn on the box face ---------- */
function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const C = { ink: "#2E1512", cream: "#F3E8CC", paper: "#FBF6E9", carrot: "#F96015", muted: "#6B5244" };

/** "2/3 sachet", centred: a small numerator, slash and denominator in the same font,
    so every fraction has the same width rhythm. */
function drawAmount(ctx: CanvasRenderingContext2D, whole: number, num: number, den: number, cx: number, base: number, size: number) {
  const F = (px: number, w = 800) => `${w} ${px}px 'Nunito Sans', sans-serif`;
  const small = Math.round(size * 0.58);
  const parts: { t: string; font: string; dy: number }[] = [];
  if (whole) parts.push({ t: String(whole), font: F(size), dy: 0 });
  if (whole && den > 1) parts.push({ t: " + ", font: F(Math.round(size * 0.6), 600), dy: -size * 0.12 });
  if (den > 1) parts.push(
    { t: String(num), font: F(small), dy: -size * 0.33 },
    { t: "/", font: F(size, 500), dy: 0 },
    { t: String(den), font: F(small), dy: 0 },
  );
  if (whole && den > 1) size = Math.round(size * 0.8);
  parts.push({ t: whole > 1 || (whole && den > 1) ? " sachets" : " sachet", font: F(whole && den > 1 ? Math.round(size * 0.75) : size), dy: 0 });
  const widths = parts.map((p) => { ctx.font = p.font; return ctx.measureText(p.t).width; });
  let x = cx - widths.reduce((a, b) => a + b, 0) / 2;
  ctx.textAlign = "left";
  parts.forEach((p, i) => { ctx.font = p.font; ctx.fillText(p.t, x, base + p.dy); x += widths[i]; });
  ctx.textAlign = "center";
}

export function drawOverlay(s: Settings) {
  const c = document.getElementById("km-fill") as HTMLCanvasElement | null;
  if (!c) return;
  const ctx = c.getContext("2d")!;
  const W = c.width, H = c.height, m = masala(s);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "rgba(46, 21, 18, 0.42)";
  ctx.fillRect(0, 0, W, H);

  // the sachet(s), with the share to use filled in carrot; past one sachet, a full one sits beside it
  const two = m.sachets > 1;
  const sw = W * (two ? 0.3 : 0.36), sh = H * 0.34, sy = H * 0.07, gap = W * 0.06;
  const xs = two ? [(W - 2 * sw - gap) / 2, (W - 2 * sw - gap) / 2 + sw + gap] : [(W - sw) / 2];
  const fills = two ? [1, m.den === 1 ? 1 : m.rem] : [m.whole ? 1 : m.rem];
  xs.forEach((sx, i) => {
    ctx.fillStyle = C.paper; rr(ctx, sx, sy, sw, sh, 12); ctx.fill();
    ctx.save(); rr(ctx, sx, sy, sw, sh, 12); ctx.clip();
    const fh = sh * fills[i];
    ctx.fillStyle = C.carrot; ctx.fillRect(sx, sy + sh - fh, sw, fh);
    ctx.restore();
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; rr(ctx, sx, sy, sw, sh, 12); ctx.stroke();
    ctx.lineWidth = 3;
    for (let x = sx + 16; x < sx + sw - 12; x += 16) { ctx.beginPath(); ctx.moveTo(x, sy + 7); ctx.lineTo(x, sy + 20); ctx.stroke(); }
  });
  // the cut line, on the sachet being cut
  const cut = xs[xs.length - 1], fillLast = fills[fills.length - 1];
  if (fillLast < 1) {
    const ly = sy + sh - sh * fillLast;
    ctx.setLineDash([14, 9]); ctx.lineWidth = 4; ctx.strokeStyle = C.paper;
    ctx.beginPath(); ctx.moveTo(cut - 30, ly); ctx.lineTo(cut + sw + 30, ly); ctx.stroke();
    ctx.setLineDash([]);
  }

  // the answer, on a paper card
  const bx = 34, by = H * 0.5, bw = W - 68, bh = H * 0.36;
  ctx.fillStyle = C.paper; rr(ctx, bx, by, bw, bh, 18); ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = "#A9380B";
  ctx.font = "800 24px 'Nunito Sans', sans-serif";
  ctx.fillText("B A S   I T N A", W / 2, by + bh * 0.2);
  ctx.fillStyle = C.ink;
  drawAmount(ctx, m.whole, m.num, m.den, W / 2, by + bh * 0.52, 84);
  ctx.fillStyle = C.muted;
  ctx.font = "600 28px 'Nunito Sans', sans-serif";
  ctx.fillText(`About ${m.grams} g · for ${s.serves}${s.spice === "mild" ? " · mild" : ""}`, W / 2, by + bh * 0.7);
  if (s.urdu) {
  ctx.fillStyle = C.ink; ctx.direction = "rtl";
  let size = 34;
  do { ctx.font = `${size}px Gulzar, serif`; size -= 2; } while (ctx.measureText(m.urdu).width > bw - 40 && size > 18);
  ctx.fillText(m.urdu, W / 2, by + bh * 0.92);
  ctx.direction = "ltr";
  }

  const mesh = (document.getElementById("km-fill-plane") as any)?.getObject3D?.("mesh");
  if (mesh?.material?.map) mesh.material.map.needsUpdate = true;
}

export const OVERLAY_HEIGHT = Math.round(512 * RECIPE.boxAspect);
