/* A label box joined to a point on the phone by a thin line, like a note on a printed diagram.
   The line is measured from the real positions of the phone and the box, so it lands on the
   exact part of the screen it describes, whatever the layout. */
import * as React from "react";
import { cn } from "./ui/utils";

type Pt = [number, number]; // a point on the phone, as fractions of its width and height

export function Leader({ wrap, phone, box, target, tone = "ink", deps = [] }: {
  wrap: React.RefObject<HTMLElement>; phone: React.RefObject<HTMLElement>; box: React.RefObject<HTMLElement>;
  target: Pt; tone?: "ink" | "cream"; deps?: unknown[];
}) {
  const [g, setG] = React.useState<{ d: string; x: number; y: number; w: number; h: number } | null>(null);
  React.useLayoutEffect(() => {
    const calc = () => {
      const W = wrap.current?.getBoundingClientRect(), P = phone.current?.getBoundingClientRect(), B = box.current?.getBoundingClientRect();
      if (!W || !P || !B) return;
      const tx = P.left - W.left + target[0] * P.width, ty = P.top - W.top + target[1] * P.height;
      let d: string;
      if (B.left >= P.right - 8) {           // box to the right of the phone
        const ax = B.left - W.left, ay = B.top - W.top + 22, ex = P.right - W.left + Math.min(28, Math.max(6, (B.left - P.right) / 2));
        d = `M${ax} ${ay} H${ex} L${tx} ${ty}`;
      } else if (B.right <= P.left + 8) {    // box to the left
        const ax = B.right - W.left, ay = B.top - W.top + 22, ex = P.left - W.left - Math.min(28, Math.max(6, (P.left - B.right) / 2));
        d = `M${ax} ${ay} H${ex} L${tx} ${ty}`;
      } else {                               // box below
        const ax = Math.min(Math.max(tx, B.left - W.left + 24), B.right - W.left - 24), ay = B.top - W.top, ey = P.bottom - W.top + 14;
        d = `M${ax} ${ay} V${ey} L${tx} ${ty}`;
      }
      setG({ d, x: tx, y: ty, w: W.width, h: W.height });
    };
    calc();
    const ro = new ResizeObserver(calc);
    [wrap, phone, box].forEach((r) => r.current && ro.observe(r.current));
    addEventListener("resize", calc);
    const t = setTimeout(calc, 400); // once fonts and transitions settle
    return () => { ro.disconnect(); removeEventListener("resize", calc); clearTimeout(t); };
  }, [target[0], target[1], ...deps]);

  if (!g) return null;
  const c = tone === "ink" ? "#2E1512" : "#F9F6EE";
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-visible" width={g.w} height={g.h}>
      <path key={g.d} d={g.d} fill="none" stroke={c} strokeWidth="1.25" className="km-leader-line" pathLength={1} />
      <circle cx={g.x} cy={g.y} r="11" fill="none" stroke={c} strokeOpacity=".35" className="km-leader-ring" />
      <circle cx={g.x} cy={g.y} r="4" fill="#F96015" stroke={tone === "ink" ? "#F9F6EE" : "#2E1512"} strokeWidth="1.5" />
    </svg>
  );
}

export function CalloutBox({ step, title, body, total, tone = "ink", className, boxRef, kicker, onPick }: {
  kicker?: string; onPick?: (i: number) => void; step: number; title: string; body: string; total: number; tone?: "ink" | "cream"; className?: string; boxRef: React.RefObject<HTMLDivElement>;
}) {
  return (
    <div ref={boxRef} className={cn("relative z-10 rounded-md border px-3 py-3 md:px-4 md:py-3.5",
      tone === "ink" ? "border-foreground/80 bg-card text-foreground" : "border-primary-foreground/50 bg-primary text-primary-foreground", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12px] font-extrabold md:text-[13px]">{kicker ?? `Step ${step}`}</p>
        <div className="-my-3 -mr-2 flex">
          {Array.from({ length: total }, (_, i) => (
            <button key={i} type="button" onClick={() => onPick?.(i)} aria-label={`Show ${kicker ? "note" : "step"} ${i + 1}`} aria-current={i + 1 === step ? "step" : undefined}
              className="flex h-11 w-6 items-center justify-center md:w-7">
              <span className={cn("h-1 w-full rounded-full transition-colors duration-300", i + 1 === step ? "bg-brand" : tone === "ink" ? "bg-foreground/15" : "bg-primary-foreground/20")} />
            </button>
          ))}
        </div>
      </div>
      <div key={step} className="km-tick text-left">
        <p className="mt-1.5 text-[16px] font-extrabold leading-5 tracking-[-0.015em] md:text-[19px] md:leading-6">{title}</p>
        <p className={cn("mt-1 text-[13px] leading-[19px] md:text-[14.5px] md:leading-[22px]", tone === "ink" ? "text-muted-foreground" : "opacity-70")}>{body}</p>
      </div>
    </div>
  );
}

/** Draws a phone screen at one fixed design size and scales it to fit its frame,
    so the mock looks the same on a small iPhone as on a desktop. */
export function Scaled({ w = 250, children }: { w?: number; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [box, setBox] = React.useState({ k: 1, h: w * 2 });
  React.useLayoutEffect(() => {
    const el = ref.current!;
    const fit = () => { const k = el.clientWidth / w || 1; setBox({ k, h: el.clientHeight / k }); };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <div className="relative" style={{ width: w, height: box.h, transform: `scale(${box.k})`, transformOrigin: "0 0" }}>{children}</div>
    </div>
  );
}

/** The tallest the phone can be inside its stage while leaving room for the callout beside it.
    Measured, not guessed, so on every phone the whole stage fits on one screen. */
export function usePhoneFit(stage: React.RefObject<HTMLElement>, opts: { boxMin?: number; pad?: number; max?: number } = {}) {
  const { boxMin = 150, pad = 20, max = 600 } = opts;
  const [h, setH] = React.useState<number | null>(null);
  React.useLayoutEffect(() => {
    const el = stage.current; if (!el) return;
    const fit = () => {
      const cs = getComputedStyle(el);
      const innerH = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const innerW = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const wide = innerWidth >= 768;
      const byHeight = innerH - pad;
      const byWidth = wide ? Infinity : ((innerW - 16 - boxMin) * 19) / 9; // leave room for the box beside it
      setH(Math.max(220, Math.min(max, byHeight, byWidth)));
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    addEventListener("resize", fit);
    return () => { ro.disconnect(); removeEventListener("resize", fit); };
  }, [stage, boxMin, pad, max]);
  return h;
}

/** Scroll a pinned section so that note i of n is showing. */
export function scrollToPart(section: HTMLElement | null, i: number, n: number) {
  if (!section) return;
  const top = section.getBoundingClientRect().top + scrollY;
  const run = section.offsetHeight - innerHeight;
  scrollTo({ top: top + run * ((i + 0.5) / n) * (section.id === "ammi" ? 0.8 : 1), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
