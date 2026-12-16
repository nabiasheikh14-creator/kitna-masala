/* How it works, told as a scroll story: a phone stays pinned while you scroll,
   and its screen acts out each step. Each step's text takes its turn in the light.
   On phones the steps play on their own under the phone, and you can tap through them. */
import * as React from "react";
import { cn } from "./ui/utils";
import { masala } from "./data";
import { Frac } from "./ui/frac";
import { CalloutBox, Leader, Scaled, scrollToPart, usePhoneFit } from "./Callout";

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- The three screens ---------- */
function ScreenScan({ on }: { on: boolean }) {
  return (
    <div className="absolute inset-0 bg-[#1b120f]">
      {/* box and frame share one centre point, so the frame locks onto the box */}
      <div className="absolute inset-x-0 top-0 flex h-[92%] items-center justify-center">
        <div className="relative w-[60%]">
          <div className={cn("km-track", on && "km-on")}>
            <img src="img/shan-bombay-biryani.jpg" alt="" className="w-full rounded-[3px] shadow-[0_20px_40px_rgba(0,0,0,.5)]" />
          </div>
          <div className={cn("km-lock absolute -inset-[7%]", on && "km-on")}><div className="km-frame h-full w-full" /></div>
        </div>
      </div>
      <div className={cn("km-found absolute inset-x-0 top-[9%] flex justify-center", on && "km-on")}>
        <span className="rounded-full bg-[#FBF6E9] px-3 py-1 text-[11px] font-bold text-foreground">Found it</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-5 pt-10 text-center text-[11px] font-semibold text-[#F3E8CC]/80">
        Point at the front of the box
      </div>
    </div>
  );
}

function ScreenMeasure({ on }: { on: boolean }) {
  const [i, setI] = React.useState(1);
  const SERVES = [1, 2, 4, 6];
  React.useEffect(() => {
    if (!on || reduced()) return;
    const t = setInterval(() => setI((x) => (x + 1) % SERVES.length), 1500);
    return () => clearInterval(t);
  }, [on]);
  const m = masala({ serves: SERVES[i], spice: "normal" });
  return (
    <div className="absolute inset-0 bg-[#1b120f]">
      <div className="absolute left-1/2 top-[38%] w-[62%] -translate-x-1/2 -translate-y-1/2">
        <img src="img/shan-bombay-biryani.jpg" alt="" className="w-full rounded-[3px]" />
        <div className="absolute inset-0 rounded-[3px] bg-[#2E1512]/45" />
        {/* the sachet drawn onto the box */}
        <div className="absolute inset-x-[28%] top-[8%] h-[34%] overflow-hidden rounded-[4px] border-2 border-[#FBF6E9] bg-[#FBF6E9]/15">
          <div className="absolute inset-x-0 bottom-0 bg-brand transition-[height] duration-700 ease-out" style={{ height: `${m.value * 100}%` }} />
        </div>
        <div className="absolute inset-x-[16%] border-t-2 border-dashed border-[#FBF6E9] transition-[top] duration-700 ease-out" style={{ top: `${8 + 34 * (1 - m.value)}%` }} />
        <div className="absolute inset-x-[10%] bottom-[9%] rounded-md bg-[#FBF6E9] px-2 py-2 text-center text-foreground">
          <p className="text-[8px] font-extrabold tracking-[0.3em] text-brand-ink">BAS ITNA</p>
          <p key={m.fraction} className="km-tick text-[22px] font-extrabold leading-tight tracking-[-0.02em]"><Frac num={m.num} den={m.den} /> sachet</p>
          <p className="text-[9px] font-semibold text-muted-foreground">about {m.grams} g · for {SERVES[i]}</p>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 rounded-t-[14px] bg-[#FBF6E9] p-3">
        <div className="grid grid-cols-4 gap-1">
          {SERVES.map((n, k) => (
            <span key={n} className={cn("rounded-[5px] border py-1 text-center text-[11px] font-bold transition-colors duration-300",
              k === i ? "border-foreground bg-foreground text-background" : "border-border text-foreground")}>{n}</span>
          ))}
        </div>
        <span className="mt-2 block rounded-[5px] bg-foreground py-1.5 text-center text-[10px] font-bold text-background">Got it. Start cooking</span>
      </div>
    </div>
  );
}

function ScreenCook({ on }: { on: boolean }) {
  const [left, setLeft] = React.useState(600);
  React.useEffect(() => {
    if (!on) { setLeft(600); return; }
    if (reduced()) return;
    const t = setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 600)), 1000);
    return () => clearInterval(t);
  }, [on]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");
  return (
    <div className="absolute inset-0 bg-[#F3E8CC] px-4 pt-9 text-foreground">
      <div className="flex items-center gap-2">
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#E9DBB8]"><div className="h-full w-1/2 bg-foreground" /></div>
        <span className="text-[8px] font-bold text-muted-foreground">Step 2 of 4</span>
      </div>
      <p className="mt-4 text-[8px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Step 2</p>
      <p className="mt-1 text-[19px] font-extrabold leading-[1.1] tracking-[-0.02em]">Meat and masala</p>
      <p className="mt-2 text-[10px] leading-[15px] text-foreground/85">Add the <b className="font-bold text-foreground">meat, garlic, ginger, yogurt, potatoes</b> and <b className="font-bold text-foreground">your masala</b>. Stir-fry for <b className="font-bold text-foreground">10 minutes</b>.</p>
      <div className="mt-3 flex items-center justify-between rounded-md border border-border bg-[#FBF6E9] px-3 py-2">
        <div>
          <p className="text-[7px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Stir-fry</p>
          <p className="text-[20px] font-extrabold leading-6 tabular-nums tracking-[-0.02em]">{mm}:{ss}</p>
        </div>
        <span className="rounded-[5px] bg-foreground px-2.5 py-1 text-[9px] font-bold text-background">Pause</span>
      </div>
      <div className="mt-2 rounded-md bg-[#E9DBB8] px-3 py-2">
        <p className="text-[8px] font-bold">Look for</p>
        <p className="text-[9.5px] leading-[14px]">Meat soft when pressed, a thick masala, oil sitting on top.</p>
      </div>
      <span className="mt-2 block rounded-[5px] border border-input py-1.5 text-center text-[9.5px] font-bold">Compare your pot</span>
    </div>
  );
}

const Phone = React.forwardRef<HTMLDivElement, { active: number; height: number | null }>(({ active, height }, ref) => (
  <div ref={ref} role="img" aria-label="A phone showing the app at this step" className="km-phone relative rounded-[36px] bg-[#1a0f0c] p-[8px] shadow-[0_50px_80px_-30px_rgba(46,21,18,.55),inset_0_0_0_1.5px_rgba(255,255,255,.08)]"
    style={{ height: height ?? "min(86vw, calc(100svh - 245px), 600px)", aspectRatio: "9 / 19" }}>
    <div aria-hidden className="relative h-full w-full overflow-hidden rounded-[29px]">
      <Scaled>
        {[ScreenScan, ScreenMeasure, ScreenCook].map((S, i) => (
          <div key={i} className={cn("km-screen absolute inset-0", active === i && "km-screen-on")} aria-hidden={active !== i}>
            <S on={active === i} />
          </div>
        ))}
        <div className="absolute left-1/2 top-2 z-10 h-[16px] w-[64px] -translate-x-1/2 rounded-full bg-black" />
      </Scaled>
    </div>
  </div>
));

/* ---------- The section ---------- */
const STEPS = [
  { t: "Point at the box", d: "Hold your phone over the front of the box, in decent light. Give it a second to find it.", at: [0.5, 0.46] as [number, number] },
  { t: "Say how many are eating", d: "Tap the number of people. Where the line sits on the sachet is where you stop pouring.", at: [0.5, 0.875] as [number, number] },
  { t: "Put the phone down", d: "The camera switches off and the recipe stays open, with a timer for the long bits.", at: [0.5, 0.445] as [number, number] },
];

export function HowItWorks() {
  const ref = React.useRef<HTMLElement>(null);
  const wrap = React.useRef<HTMLDivElement>(null);
  const phone = React.useRef<HTMLDivElement>(null);
  const box = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState(0);
  const phoneH = usePhoneFit(wrap, { boxMin: 150 });

  React.useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current; if (!el) return;
        const r = el.getBoundingClientRect();
        const p = Math.min(0.999, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
        setActive(Math.floor(p * STEPS.length));
      });
    };
    on(); addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);

  const s = STEPS[active];
  return (
    <section id="how" ref={ref} className="km-how relative h-[230svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-[76px] md:pt-24">
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <h2 className="mx-auto max-w-2xl text-center text-[26px] font-extrabold leading-[1.08] tracking-[-0.03em] md:text-[48px]">
            Ammi would just say <span className="text-brand-ink">“andaza&nbsp;se.”</span> Here it is with numbers.
          </h2>
        </div>

        <div ref={wrap} className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-row items-center justify-center gap-4 px-5 pb-4 md:gap-28 md:px-8">
          <div className="relative shrink-0">
            <div aria-hidden className="km-glow absolute left-1/2 top-1/2 h-[140%] w-[200%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
            <Phone ref={phone} active={active} height={phoneH} />
          </div>
          <CalloutBox boxRef={box} step={active + 1} total={STEPS.length} onPick={(i) => scrollToPart(ref.current, i, STEPS.length)} title={s.t} body={s.d} className="min-w-0 flex-1 md:max-w-[300px] md:flex-none md:w-[300px]" />
          <Leader wrap={wrap} phone={phone} box={box} target={s.at} deps={[active]} />
        </div>
      </div>
    </section>
  );
}
