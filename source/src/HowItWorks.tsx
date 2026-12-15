/* How it works, told as a scroll story: a phone stays pinned while you scroll,
   and its screen acts out each step. Each step's text takes its turn in the light.
   On phones the steps play on their own under the phone, and you can tap through them. */
import * as React from "react";
import { cn } from "./ui/utils";
import { masala } from "./data";

const STEPS = [
  { t: "Point at the box", ur: "ڈبے کی طرف کیمرا کریں", d: "Hold your phone over the front of the box. It finds it in a second or two, even at an angle." },
  { t: "Say how many", ur: "کتنے لوگ؟", d: "Pick 1, 2, 4 or 6 people. The exact share of the sachet is drawn right onto the box." },
  { t: "Put the phone down. Cook.", ur: "اب پکائیں", d: "The camera turns off. Each step tells you what the pot should look like, with timers." },
];

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- The three screens ---------- */
function ScreenScan({ on }: { on: boolean }) {
  return (
    <div className="absolute inset-0 bg-[#1b120f]">
      <div className={cn("km-track absolute left-1/2 top-[46%] w-[62%] -translate-x-1/2 -translate-y-1/2", on && "km-on")}>
        <img src="img/shan-bombay-biryani.jpg" alt="" className="w-full rounded-[3px] shadow-[0_20px_40px_rgba(0,0,0,.5)]" />
      </div>
      <div className={cn("km-lock absolute left-1/2 top-[46%] aspect-[4.4/6.3] w-[66%] -translate-x-1/2 -translate-y-1/2", on && "km-on")}>
        <div className="km-frame h-full w-full" />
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
          <p key={m.fraction} className="km-tick text-[22px] font-extrabold leading-tight tracking-[-0.03em]">{m.fraction} sachet</p>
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
      <p dir="rtl" className="font-urdu text-[11px] leading-6 text-muted-foreground">گوشت اور مصالحہ ڈال کر گلنے تک پکائیں</p>
      <p className="mt-2 text-[10px] leading-[15px]">Add the meat, garlic, ginger, yogurt, potatoes and your masala. Stir-fry for 10 minutes.</p>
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

function Phone({ active }: { active: number }) {
  return (
    <div className="km-phone relative mx-auto aspect-[9/19] w-[250px] rounded-[42px] bg-[#1a0f0c] p-[9px] shadow-[0_50px_80px_-30px_rgba(46,21,18,.55),inset_0_0_0_1.5px_rgba(255,255,255,.08)] md:w-[290px]">
      <div className="relative h-full w-full overflow-hidden rounded-[34px]">
        {[ScreenScan, ScreenMeasure, ScreenCook].map((S, i) => (
          <div key={i} className={cn("km-screen absolute inset-0", active === i && "km-screen-on")} aria-hidden={active !== i}>
            <S on={active === i} />
          </div>
        ))}
        <div className="absolute left-1/2 top-2 z-10 h-[18px] w-[76px] -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  );
}

/* ---------- The section ---------- */
export function HowItWorks() {
  const [active, setActive] = React.useState(0);
  const [auto, setAuto] = React.useState(true);
  const steps = React.useRef<(HTMLLIElement | null)[]>([]);
  const wide = React.useRef(false);

  // Wide screens: the step nearest the middle of the screen is the active one
  React.useEffect(() => {
    const mq = matchMedia("(min-width: 768px)");
    const update = () => {
      wide.current = mq.matches;
      if (!mq.matches) return;
      const mid = innerHeight / 2;
      let best = 0, dist = Infinity;
      steps.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid);
        if (d < dist) { dist = d; best = i; }
      });
      setActive(best);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    mq.addEventListener("change", update);
    return () => { removeEventListener("scroll", update); mq.removeEventListener("change", update); };
  }, []);

  // Phones: the steps play on their own until you tap one
  React.useEffect(() => {
    if (!auto || reduced()) return;
    const t = setInterval(() => { if (!wide.current) setActive((a) => (a + 1) % 3); }, 4200);
    return () => clearInterval(t);
  }, [auto]);

  return (
    <section id="how" className="km-how relative scroll-mt-16 overflow-clip">
      <div className="mx-auto max-w-6xl px-5 pt-24 md:px-8 md:pt-32">
        <p className="km-how-label text-[11px] font-bold uppercase tracking-[0.18em] text-brand-ink">How it works</p>
        <h2 className="km-how-title mt-4 max-w-3xl text-[40px] font-extrabold leading-[1.02] tracking-[-0.035em] md:text-[64px]">
          <span>Three steps.</span> <span className="text-muted-foreground">One of them needs the camera.</span>
        </h2>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-24 pt-12 md:grid-cols-[1fr_1fr] md:gap-16 md:px-8 md:pb-16 md:pt-0">
        {/* the phone, pinned on wide screens */}
        <div className="md:order-2">
          <div className="md:sticky md:top-0 md:flex md:h-[100svh] md:items-center md:justify-center">
            <div className="relative">
              <div aria-hidden className="km-glow absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full" />
              <Phone active={active} />
              <p aria-hidden className="absolute -right-2 top-1/2 hidden -translate-y-1/2 translate-x-full text-[120px] font-extrabold leading-none tracking-[-0.05em] text-foreground/[0.06] md:block lg:text-[160px]">
                0{active + 1}
              </p>
            </div>
          </div>
        </div>

        {/* the steps */}
        <ol className="md:order-1">
          {STEPS.map((s, i) => (
            <li
              key={s.t}
              ref={(el) => { steps.current[i] = el; }}
              onClick={() => { setAuto(false); setActive(i); }}
              className={cn("km-step relative cursor-pointer border-l-2 py-5 pl-6 transition-[opacity,border-color] duration-500 md:flex md:min-h-[78svh] md:cursor-default md:flex-col md:justify-center md:border-l-0 md:pl-0",
                active === i ? "border-brand opacity-100" : "border-border opacity-40 md:opacity-25")}
            >
              <p className="text-[13px] font-bold tabular-nums text-brand-ink">0{i + 1} <span className="text-muted-foreground">/ 03</span></p>
              <h3 className="mt-2 text-[26px] font-extrabold leading-[1.1] tracking-[-0.025em] md:mt-4 md:text-[44px]">{s.t}</h3>
              <p dir="rtl" lang="ur" className="mt-1 text-right font-urdu text-[20px] leading-10 text-muted-foreground md:text-left md:text-[24px] md:leading-[48px]">{s.ur}</p>
              <p className="mt-2 max-w-sm text-[15px] leading-6 text-muted-foreground md:text-[17px] md:leading-7">{s.d}</p>
              {i === 0 ? <p className="mt-4 hidden text-[13px] font-semibold text-muted-foreground md:block">Scroll ↓</p> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
