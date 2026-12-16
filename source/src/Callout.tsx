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
        const ax = B.left - W.left, ay = B.top - W.top + 22, ex = P.right - W.left + 28;
        d = `M${ax} ${ay} H${ex} L${tx} ${ty}`;
      } else if (B.right <= P.left + 8) {    // box to the left
        const ax = B.right - W.left, ay = B.top - W.top + 22, ex = P.left - W.left - 28;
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
  const c = tone === "ink" ? "#2E1512" : "#F3E8CC";
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-visible" width={g.w} height={g.h}>
      <path key={g.d} d={g.d} fill="none" stroke={c} strokeWidth="1.25" className="km-leader-line" pathLength={1} />
      <circle cx={g.x} cy={g.y} r="11" fill="none" stroke={c} strokeOpacity=".35" className="km-leader-ring" />
      <circle cx={g.x} cy={g.y} r="4" fill="#F96015" stroke={tone === "ink" ? "#FBF6E9" : "#2E1512"} strokeWidth="1.5" />
    </svg>
  );
}

export function CalloutBox({ step, title, body, total, tone = "ink", className, boxRef, kicker }: {
  kicker?: string; step: number; title: string; body: string; total: number; tone?: "ink" | "cream"; className?: string; boxRef: React.RefObject<HTMLDivElement>;
}) {
  return (
    <div ref={boxRef} className={cn("relative z-10 rounded-md border px-4 py-3.5",
      tone === "ink" ? "border-foreground/80 bg-card text-foreground" : "border-primary-foreground/50 bg-primary text-primary-foreground", className)}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-extrabold">{kicker ?? `Step ${step}`}</p>
        <div className="flex gap-1" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={cn("h-1 w-4 rounded-full transition-colors duration-300", i + 1 === step ? "bg-brand" : tone === "ink" ? "bg-foreground/15" : "bg-primary-foreground/20")} />
          ))}
        </div>
      </div>
      <div key={step} className="km-tick">
        <p className="mt-1.5 text-[19px] font-extrabold leading-6 tracking-[-0.015em]">{title}</p>
        <p className={cn("mt-1 text-[14.5px] leading-[22px]", tone === "ink" ? "text-muted-foreground" : "opacity-70")}>{body}</p>
      </div>
    </div>
  );
}
