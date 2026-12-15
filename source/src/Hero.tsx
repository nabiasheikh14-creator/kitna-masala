/* The landing hero: a dark, linen-textured field with an embossed jaali pattern that
   catches the light under your pointer, and a lace-edged specimen card where masala
   settles into the sachet to the exact share for 1, 2, 4 or 6 people. */
import * as React from "react";
import { Camera } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "./ui/utils";
import { masala, type Settings } from "./data";

const SERVES = [1, 2, 4, 6];
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- The embossed jaali field, lit from the pointer ---------- */
const LAYERS = [
  { id: "shadow", color: "rgba(0,0,0,.4)", dx: 1, cls: "" },
  { id: "base", color: "rgba(243,232,204,.07)", dx: 0, cls: "" },
  { id: "light", color: "rgba(255,214,170,.5)", dx: 0, cls: "km-jaali-light" },
];
function Jaali() {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = ref.current!.parentElement!;
    let raf = 0, tx = 0.7, ty = 0.35, x = tx, y = ty, last = performance.now(), touched = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; touched = true; last = performance.now();
    };
    const tick = (t: number) => {
      // with no mouse, the light drifts slowly on its own
      if (!touched || t - last > 4000) { tx = 0.62 + Math.cos(t / 5200) * 0.28; ty = 0.45 + Math.sin(t / 4100) * 0.3; }
      x += (tx - x) * 0.06; y += (ty - y) * 0.06;
      const light = ref.current?.querySelector<HTMLElement>(".km-jaali-light");
      if (light) {
        const m = `radial-gradient(circle 340px at ${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%, #000 0%, rgba(0,0,0,.35) 45%, transparent 75%)`;
        light.style.webkitMaskImage = m; light.style.maskImage = m;
      }
      raf = requestAnimationFrame(tick);
    };
    if (!reduced()) { el.addEventListener("pointermove", move); raf = requestAnimationFrame(tick); }
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); };
  }, []);
  return (
    <div ref={ref} aria-hidden className="km-jaali pointer-events-none absolute inset-0">
      {/* Each layer is its own svg, so the light can be masked as an HTML element:
          Safari ignores CSS masks on shapes inside an svg. */}
      {LAYERS.map((l) => (
        <div key={l.id} className={cn("absolute inset-0", l.cls)}>
          <svg className="absolute inset-0 h-full w-full">
            <defs>
              <pattern id={`km-ogee-${l.id}`} width="44" height="64" patternUnits="userSpaceOnUse" x={l.dx} y={l.dx}>
                <g fill="none" stroke={l.color} strokeWidth="1.1">
                  <path d="M22 2 C31 12 42 18 42 32 C42 46 31 52 22 62 C13 52 2 46 2 32 C2 18 13 12 22 2 Z" />
                  <path d="M22 20 L26 32 L22 44 L18 32 Z" />
                </g>
                <g fill={l.color}><circle cx="0" cy="0" r="2.2" /><circle cx="44" cy="0" r="2.2" /><circle cx="0" cy="64" r="2.2" /><circle cx="44" cy="64" r="2.2" /></g>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#km-ogee-${l.id})`} />
          </svg>
        </div>
      ))}
    </div>
  );
}

/* ---------- The sachet, with grains of masala settling to the line ---------- */
function Sachet({ value }: { value: number }) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const level = React.useRef(value); // what's drawn now, 0..1
  const target = React.useRef(value);
  target.current = value;

  React.useEffect(() => {
    const c = canvas.current!, ctx = c.getContext("2d")!;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = 152, H = 186; // the inside of the sachet, in svg units
    c.width = W * dpr; c.height = H * dpr; ctx.scale(dpr, dpr);
    const still = reduced();
    type G = { x: number; y: number; vy: number; r: number; c: string };
    let grains: G[] = [], raf = 0, prev = performance.now();
    const colors = ["#A9380B", "#F96015", "#7A2A0C", "#FFC926"];
    // the settled masala: a fixed speckle so it reads as powder, not a flat block
    const speck = Array.from({ length: 520 }, () => ({ x: Math.random() * W, y: Math.random(), r: Math.random() * 1.1 + 0.3, c: colors[(Math.random() * 3) | 0] }));

    const draw = (t: number) => {
      const dt = Math.min(48, t - prev) / 1000; prev = t;
      const goal = target.current;
      const diff = goal - level.current;
      // fill slowly (grains pouring in), drain quickly
      level.current += still ? diff : diff > 0 ? Math.min(diff, Math.max(0.12 * dt, diff * 3 * dt)) : Math.max(diff, Math.min(-0.3 * dt, diff * 7 * dt));
      const surface = H - level.current * H;

      if (!still && diff > 0.004) for (let i = 0; i < 6; i++) grains.push({ x: W / 2 + (Math.random() - 0.5) * 26, y: -4 - Math.random() * 20, vy: 40 + Math.random() * 60, r: Math.random() * 1.4 + 0.6, c: colors[(Math.random() * 4) | 0] });
      else if (!still && Math.random() < 0.08) grains.push({ x: W / 2 + (Math.random() - 0.5) * 14, y: -4, vy: 30, r: 0.9, c: colors[(Math.random() * 3) | 0] });

      ctx.clearRect(0, 0, W, H);
      // settled powder, with a soft mounded top
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, surface + 3);
      ctx.quadraticCurveTo(W / 2, surface - (diff > 0.004 ? 9 : 3), W, surface + 3);
      ctx.lineTo(W, H);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, surface, 0, H);
      g.addColorStop(0, "#F96015"); g.addColorStop(1, "#C9480F");
      ctx.fillStyle = g; ctx.fill();
      ctx.clip();
      for (const s of speck) { ctx.fillStyle = s.c; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(s.x, surface + s.y * (H - surface + 6), s.r, 0, 7); ctx.fill(); }
      ctx.restore();
      ctx.globalAlpha = 1;
      // falling grains
      grains = grains.filter((p) => {
        p.vy += 520 * dt; p.y += p.vy * dt;
        ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
        return p.y < surface;
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const lineY = 50 + 186 * (1 - value);
  return (
    <svg viewBox="0 0 200 262" className="w-full overflow-visible" role="img" aria-label={`The sachet, filled to ${Math.round(value * 100)} percent`}>
      <defs>
        <clipPath id="km-sachet-in"><rect x="24" y="50" width="152" height="186" rx="4" /></clipPath>
      </defs>
      {/* body */}
      <rect x="20" y="30" width="160" height="210" rx="10" fill="#FBF6E9" stroke="#2E1512" strokeWidth="3" />
      <foreignObject x="24" y="50" width="152" height="186" clipPath="url(#km-sachet-in)">
        <canvas ref={canvas} style={{ width: 152, height: 186, display: "block" }} />
      </foreignObject>
      {/* crimped top */}
      <path d="M20 40 h160" stroke="#2E1512" strokeWidth="3" />
      {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${30 + i * 10} 31 v8`} stroke="#2E1512" strokeWidth="2" />)}
      {/* the cut line */}
      <g className="km-cut" style={{ transform: `translateY(${lineY}px)` }}>
        <path d="M-8 0 H208" stroke="#2E1512" strokeWidth="2.5" strokeDasharray="7 5" />
        <g transform="translate(212 0) scale(.9)">
          <circle cx="-2" cy="-5" r="4" fill="none" stroke="#2E1512" strokeWidth="2" />
          <circle cx="-2" cy="5" r="4" fill="none" stroke="#2E1512" strokeWidth="2" />
          <path d="M1 -3 L14 4 M1 3 L14 -4" stroke="#2E1512" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

/* ---------- Postage stamp and seal ---------- */
function Stamp({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("km-stamp", className)}>
      <div className="km-stamp-in">
        <div className="flex items-start justify-between">
          <span className="text-[22px] font-extrabold leading-none">25</span>
          <span className="font-urdu text-[13px] leading-6">پیسے</span>
        </div>
        <p dir="rtl" lang="ur" className="mt-1 text-center font-urdu text-[26px] leading-[44px]">کتنا؟</p>
        <p className="text-center text-[7px] font-bold uppercase tracking-[0.2em]">Masala Post</p>
      </div>
    </div>
  );
}

function Seal({ className }: { className?: string }) {
  const text = "BAS ITNA  ·  JUST THIS MUCH  ·  BAS ITNA  ·  JUST THIS MUCH  ·";
  return (
    <svg aria-hidden viewBox="0 0 120 120" className={cn("km-seal", className)}>
      <defs><path id="km-seal-path" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" /></defs>
      <circle cx="60" cy="60" r="57" fill="#2E1512" />
      <circle cx="60" cy="60" r="53" fill="none" stroke="#F3E8CC" strokeOpacity=".35" strokeDasharray="1 3" />
      <g className="km-seal-spin">
        <text fill="#F3E8CC" fontSize="9.6" fontWeight="800"><textPath href="#km-seal-path" textLength="272" lengthAdjust="spacing">{text}</textPath></text>
      </g>
      {/* a small chilli */}
      <path d="M50 66 C52 56 62 50 72 52 C66 55 60 60 56 70 C54 73 49 71 50 66 Z" fill="#F96015" />
      <path d="M71 52 C72 48 75 46 78 47" stroke="#F3E8CC" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- The hero ---------- */
export function Hero({ s, set, onStart, onRecipe }: { s: Settings; set: (p: Partial<Settings>) => void; onStart: () => void; onRecipe: () => void }) {
  const [auto, setAuto] = React.useState(() => !reduced());
  const [demo, setDemo] = React.useState(2);
  const serves = auto ? demo : s.serves;
  const m = masala({ serves, spice: auto ? "normal" : s.spice });

  React.useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setDemo((d) => SERVES[(SERVES.indexOf(d) + 1) % SERVES.length]), 3200);
    return () => clearInterval(t);
  }, [auto]);

  const pick = (n: number) => { setAuto(false); set({ serves: n }); };

  return (
    <section className="km-hero relative isolate overflow-hidden bg-primary text-primary-foreground">
      <div className="km-linen absolute inset-0" aria-hidden />
      <Jaali />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-primary to-transparent" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-28 md:grid-cols-[1.08fr_1fr] md:gap-10 md:px-8 md:pb-28 md:pt-36">
        <div>
          <p className="km-rise text-[11px] font-bold uppercase tracking-[0.18em] text-brand" style={{ ["--d" as any]: "100ms" }}>
            A measuring helper for boxed masala
          </p>
          <h1 className="mt-6 text-[54px] font-extrabold leading-[0.96] tracking-[-0.04em] sm:text-[72px] lg:text-[92px]">
            <span className="km-line"><span style={{ ["--d" as any]: "180ms" }}>Kitna</span></span>{" "}
            <span className="km-line"><span style={{ ["--d" as any]: "260ms" }}>masala?</span></span>
            <br />
            <span className="km-line"><span className="text-brand" style={{ ["--d" as any]: "380ms" }}>Bas itna.</span></span>
          </h1>
          <p dir="rtl" lang="ur" className="km-rise mt-5 text-right font-urdu text-[30px] leading-[60px] opacity-70 md:text-left" style={{ ["--d" as any]: "520ms" }}>
            کتنا مصالحہ؟ بس اتنا۔
          </p>
          <p className="km-rise mt-4 max-w-[30rem] text-[17px] leading-7 opacity-75" style={{ ["--d" as any]: "600ms" }}>
            Point your phone at the box. The camera marks exactly how much of the sachet to use for the people you're cooking for, then walks you through the rest.
          </p>
          <div className="km-rise mt-9 grid grid-cols-2 gap-2 sm:flex sm:gap-3" style={{ ["--d" as any]: "700ms" }}>
            <Button variant="brand" size="lg" onClick={onStart} className="px-4 sm:px-6"><Camera /> Start camera</Button>
            <Button size="lg" onClick={onRecipe} className="border border-primary-foreground/30 bg-transparent px-4 text-primary-foreground hover:bg-primary-foreground/10 sm:px-6">
              <span className="hidden sm:inline">No box?&nbsp;</span>See the recipe
            </Button>
          </div>
          <p className="km-rise mt-4 text-[13px] opacity-55" style={{ ["--d" as any]: "760ms" }}>Runs in your phone's browser. Nothing to install.</p>
        </div>

        {/* the specimen card */}
        <div className="relative mx-auto w-full max-w-[380px] md:max-w-[420px]">
          <div className="km-card-in">
            <div className="km-float">
              <p className="sr-only">Example: the share of one sachet for 1, 2, 4 or 6 people.</p>
              <div className="km-lace">
                <div className="km-lace-in px-6 pb-6 pt-5 text-foreground">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                    <span>Specimen Nº 01</span><span className="pr-14 md:pr-16">Shan</span>
                  </div>
                  <div className="mx-auto mt-4 w-[62%]"><Sachet value={m.value} /></div>
                  <div className="mt-4 flex items-end justify-between gap-3 border-t border-foreground/15 pt-4">
                    <div aria-live="polite">
                      <p key={m.fraction} className="km-tick text-[52px] font-extrabold leading-none tracking-[-0.04em] tabular-nums">{m.fraction}</p>
                      <p className="mt-1 text-[13px] font-semibold text-muted-foreground">sachet · about {m.grams} g</p>
                    </div>
                    <p key={m.urdu} dir="rtl" lang="ur" className="km-tick pb-1 text-right font-urdu text-[17px] leading-8">{m.urdu}</p>
                  </div>
                  <div className="mt-4">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Cooking for</p>
                    <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Cooking for">
                      {SERVES.map((n) => (
                        <button
                          key={n} role="radio" aria-checked={serves === n} onClick={() => pick(n)}
                          className={cn("relative h-10 overflow-hidden rounded-md border text-[15px] font-bold transition-colors",
                            serves === n ? "border-foreground bg-foreground text-background" : "border-border bg-transparent hover:bg-accent")}
                        >
                          {n}
                          {auto && serves === n ? <span className="km-progress absolute inset-x-0 bottom-0 h-[3px] bg-brand" /> : null}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <Stamp className="km-stamp-in-anim absolute -right-3 -top-8 md:-right-10 md:-top-10" />
          <Seal className="km-seal-in absolute -bottom-12 -left-3 w-[96px] md:-bottom-16 md:-left-20 md:w-[128px]" />
        </div>
      </div>
    </section>
  );
}
