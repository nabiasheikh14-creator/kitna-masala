/* Compare, as its own section: a phone shows the Compare screen while you scroll,
   and the onions in "your pot" brown with the scroll until they match the reference. */
import * as React from "react";
import { ArrowRight, X } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "./ui/utils";
import { CalloutBox, Leader, Scaled, scrollToPart, usePhoneFit } from "./Callout";

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
const PALE = [236, 222, 186], GOLD = [196, 112, 38], DEEP = [140, 66, 20];
const shade = (t: number) => (t < 0.6 ? mix(PALE, GOLD, t / 0.6) : mix(GOLD, DEEP, (t - 0.6) / 0.4));

// fixed onion slices, so both pots are the same pot
const SLICES = Array.from({ length: 46 }, (_, i) => {
  const a = (i * 137.5 * Math.PI) / 180, r = 12 + Math.sqrt(i / 46) * 64;
  return { x: 100 + Math.cos(a) * r, y: 100 + Math.sin(a) * r, rot: (i * 53) % 180, s: 0.7 + ((i * 7) % 5) / 10 };
});

/** A karahi seen from above. t: 0 = raw onions, 1 = deep golden with oil at the edges. */
export function Pot({ t, className }: { t: number; className?: string }) {
  const c = shade(t);
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <defs>
        <radialGradient id="km-pan" cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor="#3b2a22" /><stop offset="1" stopColor="#1c1310" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="98" fill="#120c0a" />
      <circle cx="100" cy="100" r="92" fill="url(#km-pan)" stroke="#4a3a32" strokeWidth="2" />
      {/* oil, shining at the edges as the onions brown */}
      <circle cx="100" cy="100" r="84" fill="none" stroke={`rgba(255,190,90,${0.08 + t * 0.5})`} strokeWidth="6" />
      <circle cx="100" cy="100" r="78" fill={mix([70, 50, 38], [120, 60, 20], t)} opacity=".55" />
      {SLICES.map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.rot}) scale(${s.s})`}>
          <path d="M-9 0 A9 6 0 0 1 9 0" fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M-5.5 0.5 A5.5 3.5 0 0 1 5.5 0.5" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" opacity=".8" />
        </g>
      ))}
      <ellipse cx="72" cy="58" rx="26" ry="9" fill="#fff" opacity={0.05 + t * 0.06} transform="rotate(-25 72 58)" />
    </svg>
  );
}

export function CompareSection({ onTry }: { onTry: () => void }) {
  const ref = React.useRef<HTMLElement>(null);
  const [p, setP] = React.useState(0.15);

  React.useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { setP(0.85); return; }
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current; if (!el) return;
        const r = el.getBoundingClientRect();
        const run = r.height - innerHeight;
        setP(Math.min(1, Math.max(0, -r.top / Math.max(1, run))));
      });
    };
    on(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

  const t = Math.min(1, p / 0.8) * 0.85;      // your pot catches up to the reference at 80% of the scroll
  const match = p >= 0.8;
  const mins = Math.max(0, Math.round((1 - Math.min(1, p / 0.8)) * 6));

  const wrap = React.useRef<HTMLDivElement>(null);
  const phone = React.useRef<HTMLDivElement>(null);
  const box = React.useRef<HTMLDivElement>(null);
  const phoneH = usePhoneFit(wrap, { boxMin: 150 });
  const NOTES = [
    { t: "Your pot, live", d: "On the left, your camera, pointed into the pan.", at: [0.27, 0.48] as [number, number] },
    { t: "Ammi's pot", d: "On the right, Ammi's own pot at this exact step, photographed in our kitchen.", at: [0.73, 0.48] as [number, number] },
    { t: "What you're looking for", d: "In plain words, so you're not guessing what “the oil separates” means.", at: [0.35, 0.915] as [number, number] },
  ];
  const n = Math.min(NOTES.length - 1, Math.floor(Math.min(p, 0.999) / 0.8 * NOTES.length));
  const note = NOTES[Math.min(n, NOTES.length - 1)];

  return (
    <section id="ammi" ref={ref} className="relative h-[200svh] bg-primary text-primary-foreground">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div className="km-linen absolute inset-0" aria-hidden />
        <div aria-hidden className="absolute left-1/2 top-[58%] h-[70vh] w-[70vh] -translate-x-1/2 -translate-y-1/2 rounded-full transition-[background] duration-500"
          style={{ background: `radial-gradient(circle, rgba(249,96,21,${0.1 + t * 0.18}), transparent 65%)` }} />

        <div className="relative mx-auto w-full max-w-6xl px-5 pt-[76px] md:px-8 md:pt-24">
          <h2 className="mx-auto max-w-2xl text-center text-[26px] font-extrabold leading-[1.08] tracking-[-0.03em] md:text-[48px]">
            “Bhuno until the oil separates.” <span className="text-brand">Okay, but what does that look like?</span>
          </h2>
        </div>

        <div ref={wrap} className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-row items-center justify-center gap-4 px-5 pb-4 md:flex-row md:gap-28 md:px-8">
          <div ref={phone} role="img" aria-label="A phone comparing your pot with Ammi's pot at the same step" className="relative mx-auto shrink-0" style={{ height: phoneH ?? "min(86vw, calc(100svh - 250px), 600px)", aspectRatio: "9 / 19" }}>
            <div aria-hidden className="absolute inset-0 rounded-[40px] bg-[#120b09] p-[8px] shadow-[0_50px_90px_-30px_rgba(0,0,0,.7),inset_0_0_0_1.5px_rgba(255,255,255,.08)]">
              <div className="relative h-full overflow-hidden rounded-[32px] bg-[#2E1512]">
               <Scaled>
                <div className="relative flex h-full flex-col">
                <div className="absolute left-1/2 top-2 z-10 h-[16px] w-[64px] -translate-x-1/2 rounded-full bg-black" />
                <div className="flex items-center justify-between px-4 pb-2 pt-8 text-[10px] font-bold">
                  <span>Compare your pot</span>
                  <span className="grid size-5 place-items-center rounded-full bg-[#F3E8CC] text-foreground"><X className="size-3" /></span>
                </div>
                <div className="grid flex-1 grid-cols-2 gap-1.5 px-1.5">
                  <div className="relative overflow-hidden rounded-[14px] bg-black">
                    <Pot t={t} className="km-wobble absolute left-1/2 top-1/2 w-[125%] -translate-x-1/2 -translate-y-1/2" />
                    <span className="absolute left-1.5 top-2 rounded-full bg-[#2E1512]/80 px-1.5 py-0.5 text-[6.5px] font-bold uppercase tracking-[0.12em]">Your pot</span>
                    <div className="km-frame absolute inset-[14%] opacity-50" />
                  </div>
                  <div className="relative overflow-hidden rounded-[14px] bg-black">
                    <img src="refs/step1.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
                    <span className="absolute left-1.5 top-2 rounded-full bg-[#2E1512]/80 px-1.5 py-0.5 text-[6.5px] font-bold uppercase tracking-[0.12em]">Ammi's pot</span>
                  </div>
                </div>
                <div className="px-3 pb-5 pt-2">
                  <p className="text-[7px] font-bold uppercase tracking-[0.14em] opacity-60">Look for</p>
                  <p className="text-[10px] font-semibold leading-[14px]">Deep golden onions, and oil shining at the edges of the pan.</p>
                </div>
                </div>
               </Scaled>
              </div>
            </div>
            {/* the verdict, outside the phone: the cook decides, the app doesn't */}
            <div className={cn("absolute z-30 hidden whitespace-nowrap rounded-md px-3 py-2 text-[12px] font-extrabold shadow-xl transition-all duration-500 md:-left-32 md:top-[20%] md:block",
              match ? "scale-100 bg-brand text-brand-foreground opacity-100" : "scale-90 bg-[#F3E8CC] text-foreground opacity-95")}>
              {match ? "They match. Next step →" : `Not yet · about ${mins} min`}
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-3 md:w-[300px] md:flex-none md:gap-4">
            <CalloutBox boxRef={box} step={n + 1} onPick={(i) => scrollToPart(ref.current, i, NOTES.length)} kicker={`${n + 1} of ${NOTES.length}`} total={NOTES.length} title={note.t} body={note.d} tone="cream" />
            <div className="flex flex-col items-center gap-2 md:flex-row md:justify-center md:gap-3">
              <Button variant="brand" onClick={onTry} className="h-11 max-md:px-3 max-md:text-[13px]">Try it on a step <ArrowRight /></Button>
              <span className={cn("whitespace-nowrap rounded-md px-2.5 py-1.5 text-[11.5px] font-extrabold transition-colors duration-500 md:hidden",
                match ? "bg-brand text-brand-foreground" : "bg-[#F3E8CC] text-foreground")}>{match ? "They match ✓" : `Not yet · ${mins} min`}</span>
            </div>
          </div>
          <Leader wrap={wrap} phone={phone} box={box} target={note.at} tone="cream" deps={[n]} />
        </div>

        {/* scroll meter */}
        <div className="absolute bottom-0 left-0 h-[3px] bg-brand transition-[width] duration-150" style={{ width: `${p * 100}%` }} aria-hidden />
      </div>
    </section>
  );
}
