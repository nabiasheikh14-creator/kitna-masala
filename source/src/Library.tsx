/* The box library as a typeset register: grouped by kind of dish, numbered,
   with dotted leaders to the Urdu name. Only the box that works is marked. */
import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "./ui/utils";
import { BRANDS, TOTAL_BOXES, type Box } from "./data";

type Row = { box: Box; brand: string; n: number };

function useInView<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

function Entry({ r, showBrand, i, onScan }: { r: Row; showBrand: boolean; i: number; onScan: () => void }) {
  const works = r.box.status === "works";
  const body = (
    <>
      <span className="w-7 shrink-0 text-[12px] font-semibold tabular-nums text-muted-foreground">{String(r.n).padStart(2, "0")}</span>
      <span className={cn("min-w-0 shrink truncate text-[16px] font-bold leading-6 tracking-[-0.005em] md:text-[17px]", works && "text-brand-ink")}>
        {r.box.name}
        {showBrand ? <span className="ml-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{r.brand}</span> : null}
      </span>
      <span aria-hidden className="km-leader mx-2 min-w-6 flex-1" />
      {works ? (
        <span className="flex shrink-0 items-center gap-1 text-[13px] font-bold text-brand-ink">Scan it <ArrowRight className="size-3.5" /></span>
      ) : r.box.urdu ? (
        <span dir="rtl" lang="ur" className="shrink-0 font-urdu text-[17px] leading-8 text-muted-foreground">{r.box.urdu}</span>
      ) : null}
    </>
  );
  const cls = "km-entry flex items-baseline py-2.5";
  return (
    <li style={{ ["--i" as any]: i }} className={cn(works && "relative -mx-3 rounded-md bg-[#F96015]/[0.08] px-3")}>
      {works ? <button onClick={onScan} className={cn(cls, "w-full text-left")}>{body}</button> : <div className={cls}>{body}</div>}
    </li>
  );
}

function Group({ title, rows, showBrand, onScan }: { title: string; rows: Row[]; showBrand: boolean; onScan: () => void }) {
  const [ref, on] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={cn("km-group break-inside-avoid pb-10", on && "km-in")}>
      <div className="flex items-baseline justify-between border-b-2 border-foreground pb-2">
        <h3 className="text-[13px] font-extrabold uppercase tracking-[0.16em]">{title}</h3>
        <span className="text-[12px] font-semibold tabular-nums text-muted-foreground">{rows.length}</span>
      </div>
      <ul className="divide-y divide-border">
        {rows.map((r, i) => <Entry key={r.brand + r.box.name} r={r} showBrand={showBrand} i={i} onScan={onScan} />)}
      </ul>
    </div>
  );
}

export function Library({ onScan }: { onScan: () => void }) {
  const [tab, setTab] = React.useState("all");
  const [open, setOpen] = React.useState(false);
  const brands = tab === "all" ? BRANDS : BRANDS.filter((b) => b.id === tab);

  // number every box once, then group by kind of dish
  const rows: Row[] = brands.flatMap((b) => b.boxes.map((box) => ({ box, brand: b.name, n: 0 })));
  const order: string[] = [];
  const groups = new Map<string, Row[]>();
  for (const r of rows) {
    const k = r.box.range || "Masala";
    if (!groups.has(k)) { groups.set(k, []); order.push(k); }
    groups.get(k)!.push(r);
  }
  // the group with the working box first
  order.sort((a, b) => Number(groups.get(b)!.some((r) => r.box.status === "works")) - Number(groups.get(a)!.some((r) => r.box.status === "works")));
  let k = 0;
  for (const g of order) for (const r of groups.get(g)!) r.n = ++k; // number in the order they're shown
  const shown = open ? order : order.slice(0, 3);
  const brand = BRANDS.find((b) => b.id === tab);

  const [head, headOn] = useInView<HTMLDivElement>();

  return (
    <section id="boxes" className="relative scroll-mt-16 border-t border-border">
      <div className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <div ref={head} className={cn("km-head grid gap-8 md:grid-cols-[1fr_auto] md:items-end", headOn && "km-in")}>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-ink">The pantry</p>
            <h2 className="mt-4 text-[40px] font-extrabold leading-[1.02] tracking-[-0.035em] md:text-[64px]">
              Every box, <span className="text-muted-foreground">one at a time.</span>
            </h2>
            <p className="mt-5 max-w-lg text-[17px] leading-7 text-muted-foreground">
              Biryani works today. The rest of the pantry is next, box by box.
            </p>
          </div>
          <p className="text-[96px] font-extrabold leading-[0.8] tracking-[-0.05em] tabular-nums md:text-[160px]">
            {TOTAL_BOXES}<span className="ml-2 align-top text-[14px] font-bold tracking-normal text-muted-foreground md:text-[16px]">boxes</span>
          </p>
        </div>

        {/* brands, as words */}
        <div role="tablist" aria-label="Brand" className="-mx-5 mt-12 flex items-baseline gap-x-7 overflow-x-auto whitespace-nowrap border-b border-border px-5 pb-4 [scrollbar-width:none] md:mx-0 md:gap-x-8 md:overflow-visible md:px-0">
          {[{ id: "all", name: "All brands", count: TOTAL_BOXES, plus: false }, ...BRANDS.map((b) => ({ id: b.id, name: b.name, count: b.boxes.length, plus: !b.complete }))].map((b) => (
            <button
              key={b.id} role="tab" aria-selected={tab === b.id}
              onClick={() => { setTab(b.id); setOpen(false); }}
              className={cn("relative shrink-0 text-[22px] font-extrabold tracking-[-0.02em] transition-colors md:text-[28px]",
                tab === b.id ? "text-foreground" : "text-foreground/30 hover:text-foreground/60")}
            >
              {b.name}<sup className="ml-1 text-[12px] font-bold tabular-nums tracking-normal">{b.count}{b.plus ? "+" : ""}</sup>
              <span className={cn("absolute -bottom-4 left-0 h-[3px] bg-brand transition-all duration-500", tab === b.id ? "w-full" : "w-0")} />
            </button>
          ))}
        </div>
        <p className="mt-4 min-h-5 text-[13px] text-muted-foreground">{brand ? brand.source : ""}</p>

        <div key={tab} className="mt-10 gap-12 md:columns-2 lg:columns-3">
          {shown.map((k) => <Group key={k} title={k} rows={groups.get(k)!} showBrand={tab === "all"} onScan={onScan} />)}
        </div>

        {order.length > 3 ? (
          <button onClick={() => setOpen(!open)} className="group mt-2 flex w-full items-center gap-4 text-[15px] font-bold">
            <span className="h-px flex-1 bg-border" />
            <span className="flex items-center gap-2">{open ? "Show less" : `Show all ${order.length} kinds of dish`} <ArrowRight className={cn("size-4 transition-transform", open ? "-rotate-90" : "rotate-90")} /></span>
            <span className="h-px flex-1 bg-border" />
          </button>
        ) : null}
      </div>
    </section>
  );
}
