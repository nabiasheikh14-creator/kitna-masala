/* The landing hero: a dark, linen-textured field with an embossed jaali pattern that
   catches the light under your pointer, and a lace-edged specimen card where masala
   settles into the sachet to the exact share for 1, 2, 4 or 6 people. */
import * as React from "react";
import { Camera } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "./ui/utils";
import { masala, type Settings } from "./data";
import { Frac } from "./ui/frac";
import qrcode from "qrcode-generator";

/** On a laptop the webcam faces you, not the counter: send people to their phone instead. */
function DesktopQR() {
  const svg = React.useMemo(() => {
    const q = qrcode(0, "M");
    q.addData(location.origin + "/#/scan");
    q.make();
    return q.createSvgTag({ cellSize: 3, margin: 0, scalable: true });
  }, []);
  return (
    <div className="km-rise mt-10 hidden max-w-[32rem] items-center gap-4 border-t border-primary-foreground/25 pt-6 md:flex" style={{ ["--d" as any]: "820ms" }}>
      <div className="size-[76px] shrink-0 rounded-md bg-[#FFFFFF] p-2 [&_path]:fill-[#2E1512] [&_rect]:fill-transparent" aria-hidden dangerouslySetInnerHTML={{ __html: svg }} />
      <p className="text-[14px] leading-[21px] text-primary-foreground/80"><span className="font-bold text-primary-foreground">On a laptop?</span> Scan this with your phone. The camera works best pointed at the box on your counter.</p>
    </div>
  );
}

const SERVES = [1, 2, 4, 6];
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Kitchen tiles ----------
   Square glazed tiles like a Pakistani kitchen wall: grout lines, a quarter-circle at each
   corner (so four tiles make a circle where they meet) and a four-point star in the middle.
   Pressed into the brown like a deboss: a dark edge and a light edge a pixel apart. Static. */
const TILE = 72;
function TileMotif({ color }: { color: string }) {
  const h = TILE / 2, r = TILE * 0.3, k = TILE * 0.17;
  return (
    <g fill="none" stroke={color} strokeWidth="1.1">
      <rect x="0.5" y="0.5" width={TILE - 1} height={TILE - 1} />
      <path d={`M0 ${r} A${r} ${r} 0 0 0 ${r} 0 M${TILE - r} 0 A${r} ${r} 0 0 0 ${TILE} ${r} M${TILE} ${TILE - r} A${r} ${r} 0 0 0 ${TILE - r} ${TILE} M${r} ${TILE} A${r} ${r} 0 0 0 0 ${TILE - r}`} />
      <path d={`M${h} ${h - k * 1.6} Q${h} ${h} ${h + k * 1.6} ${h} Q${h} ${h} ${h} ${h + k * 1.6} Q${h} ${h} ${h - k * 1.6} ${h} Q${h} ${h} ${h} ${h - k * 1.6} Z`} />
      <circle cx={h} cy={h} r={k * 0.35} />
    </g>
  );
}
function Tiles() {
  const layers = [
    { id: "dk", c: "rgba(0,0,0,.42)", o: 1 },
    { id: "lt", c: "rgba(249,246,238,.085)", o: 0 },
  ];
  return (
    <div aria-hidden className="km-tiles pointer-events-none absolute inset-0 opacity-90">
      <svg className="absolute inset-0 h-full w-full">
        <defs>
          {layers.map((l) => (
            <pattern key={l.id} id={`km-tile-${l.id}`} width={TILE} height={TILE} patternUnits="userSpaceOnUse" x={l.o} y={l.o}>
              <TileMotif color={l.c} />
            </pattern>
          ))}
        </defs>
        {layers.map((l) => <rect key={l.id} width="100%" height="100%" fill={`url(#km-tile-${l.id})`} />)}
      </svg>
    </div>
  );
}


function TilesLight() {
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
      <defs><pattern id="km-tile-light" width={TILE} height={TILE} patternUnits="userSpaceOnUse"><TileMotif color="rgba(46,21,18,.07)" /></pattern></defs>
      <rect width="100%" height="100%" fill="url(#km-tile-light)" />
    </svg>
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
      <rect x="20" y="30" width="160" height="210" rx="10" fill="#F9F6EE" stroke="#2E1512" strokeWidth="3" />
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
      <circle cx="60" cy="60" r="53" fill="none" stroke="#F9F6EE" strokeOpacity=".35" strokeDasharray="1 3" />
      <g className="km-seal-spin">
        <text fill="#F9F6EE" fontSize="9.6" fontWeight="800"><textPath href="#km-seal-path" textLength="272" lengthAdjust="spacing">{text}</textPath></text>
      </g>
      {/* a small chilli */}
      <path d="M50 66 C52 56 62 50 72 52 C66 55 60 60 56 70 C54 73 49 71 50 66 Z" fill="#F96015" />
      <path d="M71 52 C72 48 75 46 78 47" stroke="#F9F6EE" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- The hero ---------- */
export function Hero({ s, set, onStart, onRecipe }: { s: Settings; set: (p: Partial<Settings>) => void; onStart: () => void; onRecipe: () => void }) {
  const [auto, setAuto] = React.useState(() => !reduced());
  const [demo, setDemo] = React.useState(2);
  const serves = demo; // a demo: it never changes your real settings
  const m = masala({ serves, spice: "normal" });

  React.useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setDemo((d) => SERVES[(SERVES.indexOf(d) + 1) % SERVES.length]), 3200);
    return () => clearInterval(t);
  }, [auto]);

  const pick = (n: number) => { setAuto(false); setDemo(n); };

  const steps = [
    { n: "1", t: "Point.", d: "Your phone at the box", pos: "left-4 top-[16%] md:left-8" },
    { n: "2", t: "Scan.", d: "It finds your share", pos: "right-4 top-[36%] md:right-6" },
    { n: "3", t: "Cook.", d: "Step by step, with Ammi", pos: "left-3 top-[45%] md:left-4 md:top-[54%]" },
  ];
  return (
    <section className="km-hero relative isolate overflow-hidden bg-primary text-primary-foreground">
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-28 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-16 md:px-8 md:pb-24 md:pt-32">
        <div className="flex flex-col items-start text-left">
          <h1 className="text-[56px] font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-[76px] lg:text-[100px]">
            <span className="km-line"><span style={{ ["--d" as any]: "180ms" }}>Kitna</span></span>{" "}
            <span className="km-line"><span style={{ ["--d" as any]: "260ms" }}>masala?</span></span>
            <br />
            <span className="km-line"><span className="text-[#EA5410]" style={{ ["--d" as any]: "380ms" }}>Bas itna.</span></span>
          </h1>
          <p className="km-rise mt-6 max-w-[32rem] text-[17px] leading-7 text-primary-foreground/85 md:text-[19px] md:leading-[30px]" style={{ ["--d" as any]: "600ms" }}>
            Ammi never measured. She'd tip the packet, look at the pot, and tip a little more. If you're cooking for two, far from her kitchen, point your phone at the box and it'll show you where to stop.
          </p>
          <div className="km-rise mt-9 grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:gap-3" style={{ ["--d" as any]: "700ms" }}>
            <Button variant="brand" size="lg" onClick={onStart} className="px-4 sm:px-6"><Camera /> Start camera</Button>
            <Button size="lg" onClick={onRecipe} className="border border-primary-foreground/60 bg-transparent px-4 text-primary-foreground hover:bg-primary-foreground/10 sm:px-6">
              See the recipe
            </Button>
          </div>
          <p className="km-rise mt-4 max-w-[30rem] text-[13.5px] leading-5 text-primary-foreground/75 md:hidden" style={{ ["--d" as any]: "760ms" }}>
            Works with the <strong className="font-bold text-primary-foreground">Shan Special Bombay Biryani</strong> box for now, in your phone's browser. No app to download.
          </p>
          <DesktopQR />
        </div>

        {/* the phone, scanning the box */}
        <div className="km-rise relative w-full" style={{ ["--d" as any]: "500ms" }}>
          <div className="km-scan-panel relative flex h-[600px] items-center justify-center overflow-hidden rounded-[24px] bg-[#F9EDE1] md:h-[640px] md:rounded-[28px]">
            <TilesLight />
            <div className="relative h-[544px] w-[262px] rounded-[40px] bg-primary p-[9px] md:h-[600px] md:w-[290px] md:rounded-[44px]">
              <div className="relative h-full w-full overflow-hidden rounded-[32px] bg-[#1B0D0B] md:rounded-[36px]">
                <img src="img/scan-view.jpg" alt="The camera view: a hand holding the Shan Special Bombay Biryani box over the pot" className="absolute inset-0 h-full w-full object-cover" />
                <div aria-hidden className="absolute left-1/2 top-3 h-5 w-[76px] -translate-x-1/2 rounded-full bg-black" />
                <p className="absolute left-1/2 top-[46px] -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-3 py-1.5 text-[12px] font-bold text-brand-foreground">Box found</p>
                <svg aria-hidden viewBox="0 0 272 582" preserveAspectRatio="none" className="absolute inset-0 h-full w-full"><path d="M24 108v-28h28M248 108v-28h-28M24 300v28h28M248 300v28h-28" fill="none" stroke="#F9F6EE" strokeWidth="3" strokeLinecap="round" /></svg>
                <div className="absolute inset-x-2.5 bottom-2.5 rounded-[22px] bg-background px-4 pb-3.5 pt-4 text-foreground md:rounded-[26px]">
                  <p className="sr-only">Example: the share of one sachet of Shan Special Bombay Biryani for 1, 2, 4 or 6 people.</p>
                  <div className="flex items-center gap-3.5">
                    <div className="w-[64px] shrink-0 md:w-[76px]"><Sachet value={m.value} /></div>
                    <div aria-live="polite">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-ink">Bas itna</p>
                      <p key={m.fraction} className="km-tick mt-1 text-[40px] font-extrabold leading-none tracking-[-0.02em] md:text-[44px]"><Frac num={m.num} den={m.den} /></p>
                      <p className="mt-1.5 whitespace-nowrap text-[12.5px] font-bold text-muted-foreground md:text-[13px]">sachet · about {m.grams} g</p>
                    </div>
                  </div>
                  <p className="mb-1.5 mt-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Cooking for</p>
                  <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Cooking for">
                    {SERVES.map((n) => (
                      <button
                        key={n} role="radio" aria-checked={serves === n} onClick={() => pick(n)}
                        className={cn("relative h-11 overflow-hidden rounded-md border text-[14px] font-bold transition-colors",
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
            <ol aria-label="How it works" className="pointer-events-none absolute inset-0 m-0 list-none p-0">
              {steps.map((st, i) => (
                <li key={st.n} className={cn("km-float km-chip pointer-events-auto absolute flex items-center rounded-full border border-border bg-background text-foreground shadow-[0_12px_28px_rgba(46,21,18,0.16)]", st.pos)} style={{ animationDelay: `${-1.7 * i}s` }}>
                  <span className={cn("grid size-[26px] shrink-0 place-items-center rounded-full text-[13px] font-bold", i === 2 ? "bg-brand text-brand-foreground" : "bg-foreground text-background")}>{st.n}</span>
                  <span className="km-label">
                    <strong className="block text-[15px] leading-[19px]">{st.t}</strong>
                    <span className="block whitespace-nowrap text-[12px] leading-4 text-muted-foreground">{st.d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
