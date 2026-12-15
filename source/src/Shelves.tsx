/* The pantry, drawn: one shelf per brand. As you scroll, the shelves slide past in
   opposite directions and the count climbs. Every box is a typeset front in the
   app's own palette (no brand packaging), except the one that works: your photo. */
import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "./ui/utils";
import { BRANDS, TOTAL_BOXES, type Box } from "./data";

const LOOK: Record<string, [string, string]> = {
  Rice: ["#FBF6E9", "#2E1512"], "Karachi Khaas": ["#2E1512", "#F3E8CC"], Curry: ["#2E1512", "#F3E8CC"],
  Salan: ["#6B5244", "#F3E8CC"], Bhunna: ["#A9380B", "#FBF6E9"], BBQ: ["#A9380B", "#FBF6E9"],
  Haleem: ["#18542A", "#F3E8CC"], Fried: ["#E9DBB8", "#2E1512"], Rozana: ["#E9DBB8", "#2E1512"],
};

function BoxFront({ box, brand, onScan }: { box: Box; brand: string; onScan: () => void }) {
  if (box.status === "works") {
    return (
      <button onClick={onScan} aria-label={`${brand} ${box.name}: works now, scan it`}
        className="km-box km-box-live group relative aspect-[4.4/6.3] w-[var(--bw)] shrink-0 overflow-visible rounded-[3px]">
        <img src="img/shan-bombay-biryani.jpg" alt="" className="h-full w-full rounded-[3px] object-cover" />
        <span className="absolute -top-9 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-brand px-2.5 py-1 text-[11px] font-extrabold text-brand-foreground shadow-lg">
          Works now <ArrowRight className="size-3" />
        </span>
      </button>
    );
  }
  const [bg, fg] = LOOK[box.range || ""] || ["#F3E8CC", "#2E1512"];
  return (
    <div className="km-box relative flex aspect-[4.4/6.3] w-[var(--bw)] shrink-0 flex-col justify-between overflow-hidden rounded-[3px] p-[calc(var(--bw)*0.07)]"
      style={{ background: bg, color: fg }}>
      <div className="flex items-center justify-between text-[calc(var(--bw)*0.075)] font-extrabold uppercase tracking-[0.14em] opacity-70">
        <span>{brand}</span>
      </div>
      <div className="text-center">
        <span className="mx-auto mb-[calc(var(--bw)*0.05)] block aspect-square w-[calc(var(--bw)*0.3)] rounded-full border-[1.5px] opacity-50" style={{ borderColor: fg }} />
        {box.urdu ? <p dir="rtl" lang="ur" className="font-urdu text-[calc(var(--bw)*0.15)] leading-[1.7]">{box.urdu}</p> : null}
      </div>
      <p className="text-[calc(var(--bw)*0.105)] font-extrabold leading-[1.1] tracking-[-0.01em]">{box.name}</p>
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-white/10" />
    </div>
  );
}

export function Shelves({ onScan }: { onScan: () => void }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const rows = React.useRef<(HTMLDivElement | null)[]>([]);
  const [p, setP] = React.useState(0);

  React.useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setP(0.35); return; }
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current; if (!el) return;
        const r = el.getBoundingClientRect();
        setP(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))));
      });
    };
    on(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

  // each shelf travels its own overflow; alternate shelves run the other way
  const shift = (i: number) => {
    const row = rows.current[i];
    if (!row) return 0;
    const over = Math.max(0, row.scrollWidth - row.clientWidth);
    return i % 2 === 0 ? -over * p : -over * (1 - p);
  };
  const count = Math.round(TOTAL_BOXES * Math.min(1, 0.15 + p * 1.1));

  return (
    <div ref={ref} className="relative h-[280svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-16">
        <div className="mx-auto flex w-full max-w-6xl items-end justify-between gap-6 px-5 md:px-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-ink">The pantry</p>
            <h2 className="mt-3 text-[36px] font-extrabold leading-[1] tracking-[-0.035em] md:text-[60px]">
              Every box, <span className="text-muted-foreground">one at a time.</span>
            </h2>
          </div>
          <p className="shrink-0 text-right">
            <span className="block text-[56px] font-extrabold leading-none tracking-[-0.05em] tabular-nums md:text-[104px]">{count}</span>
            <span className="text-[12px] font-bold text-muted-foreground">boxes · 1 works today</span>
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-2 md:mt-8 md:gap-4" style={{ ["--bw" as any]: "clamp(62px, min(7.4vw, 10.5svh), 104px)" }}>
          {BRANDS.map((b, i) => (
            <div key={b.id} className="relative">
              <div
                ref={(el) => { rows.current[i] = el; }}
                className={cn("km-shelf-row flex items-end gap-[calc(var(--bw)*0.12)] overflow-hidden pl-5 pr-5 md:pl-[max(2rem,calc((100vw-72rem)/2+2rem))]", i === 0 ? "pt-10" : "pt-3")}
              >
                <div className="flex items-end gap-[calc(var(--bw)*0.12)] will-change-transform" style={{ transform: `translate3d(${shift(i)}px,0,0)` }}>
                  <div className="mr-2 flex w-[calc(var(--bw)*1.3)] shrink-0 flex-col justify-end pb-1">
                    <p className="text-[clamp(20px,2.6vw,34px)] font-extrabold leading-none tracking-[-0.03em]">{b.name}</p>
                    <p dir="rtl" lang="ur" className="mt-1 text-left font-urdu text-[18px] leading-9 text-muted-foreground">{b.urdu}</p>
                    <p className="text-[11px] font-bold tabular-nums text-muted-foreground">{b.boxes.length}{b.complete ? "" : "+"} boxes</p>
                  </div>
                  {b.boxes.map((box) => <BoxFront key={box.name} box={box} brand={b.name} onScan={onScan} />)}
                </div>
              </div>
              {/* the shelf itself */}
              <div aria-hidden className="km-plank h-[14px] md:h-[18px]" />
            </div>
          ))}
        </div>
        <p className="mx-auto mt-6 w-full max-w-6xl px-5 text-[13px] text-muted-foreground md:px-8">Keep scrolling for the full list.</p>
      </div>
    </div>
  );
}
