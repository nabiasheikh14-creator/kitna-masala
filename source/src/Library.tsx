/* The pantry: the original box cards, standing on wooden shelves, one shelf per row.
   Each shelf's boxes drop into place as it scrolls into view.
   A box with a product photo shows it; boxes that don't work yet are greyed out. */
import * as React from "react";
import { ArrowRight } from "lucide-react";
import { Badge } from "./ui/badge";
import { cn } from "./ui/utils";
import { BRANDS, TOTAL_BOXES, type Box } from "./data";

function useCols() {
  const pick = () => (innerWidth >= 1280 ? 6 : innerWidth >= 1024 ? 5 : innerWidth >= 640 ? 4 : 2);
  const [c, setC] = React.useState(pick);
  React.useEffect(() => { const on = () => setC(pick()); addEventListener("resize", on); return () => removeEventListener("resize", on); }, []);
  return c;
}

function BoxCard({ box, brand, onScan, soon }: { box: Box; brand: string; onScan: () => void; soon: (name: string) => void }) {
  const works = box.status === "works";
  const [broken, setBroken] = React.useState(false);
  const photo = works ? "img/shan-bombay-biryani.jpg" : !broken ? box.img : undefined;

  if (works) {
    return (
      <button onClick={onScan} className="km-card group relative aspect-[4.4/6.3] w-full overflow-hidden rounded-lg text-center outline-none ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-ring">
        <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/20 to-transparent" />
        <div className="absolute inset-x-0 top-0 flex justify-center p-2.5 md:p-3"><Badge variant="brand">Works now</Badge></div>
        <div className="absolute inset-x-0 bottom-0 p-2.5 text-background md:p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] opacity-80 md:text-[11px]">{brand}</p>
          <p className="mt-0.5 text-[13px] font-bold leading-4 md:text-[16px] md:leading-5">{box.name}</p>
          <p className="mt-1.5 flex items-center justify-center gap-1 text-[12px] font-semibold md:text-[13px]">Scan it <ArrowRight className="size-3.5" /></p>
        </div>
      </button>
    );
  }
  if (photo) {
    return (
      <button onClick={() => soon(`${brand} ${box.name}`)} className="km-card km-soon group relative aspect-[4.4/6.3] w-full overflow-hidden rounded-lg border border-border bg-card text-center" aria-label={`${brand} ${box.name}, coming next`}>
        <img src={photo} alt={`${brand} ${box.name}`} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)}
          className="absolute inset-x-0 top-0 h-[60%] w-full object-contain p-1.5 opacity-55 md:h-[74%] grayscale transition duration-500 group-hover:opacity-85 md:p-3" />
        <div className="absolute inset-x-0 bottom-0 p-2.5 md:p-3">
          <p className="line-clamp-2 text-[11.5px] font-bold leading-[14px] md:line-clamp-1 md:text-[14px] md:leading-5">{box.name}</p>
          <p className="truncate text-[9px] font-semibold uppercase tracking-[0.08em] text-muted-foreground md:text-[11px] md:tracking-[0.1em]"><span className="hidden md:inline">{brand} · </span>Coming next</p>
        </div>
      </button>
    );
  }
  return (
    <button onClick={() => soon(`${brand} ${box.name}`)} aria-label={`${brand} ${box.name}, coming next`} className="km-card km-soon flex aspect-[4.4/6.3] w-full flex-col justify-between rounded-lg border border-border bg-card p-2.5 text-center md:p-3">
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground md:text-[11px]">{brand}</p>
      <div>
        <p className="text-[13px] font-bold leading-4 tracking-[-0.005em] md:text-[16px] md:leading-5">{box.name}</p>
        {box.urdu ? <p dir="rtl" lang="ur" className="mt-1 text-center font-urdu text-[14px] leading-7 text-muted-foreground md:text-[17px] md:leading-9">{box.urdu}</p> : null}
      </div>
      <div className="flex items-center justify-center">
        <Badge variant="outline" className="shrink-0 max-md:px-1.5 max-md:text-[10px]">Coming next</Badge>
      </div>
    </button>
  );
}

function Shelf({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("km-shelf", on && "km-in")}>
      {children}
      <div aria-hidden className="km-plank" />
    </div>
  );
}

export function Library({ onScan }: { onScan: () => void }) {
  const [tab, setTab] = React.useState("all");
  const [all, setAll] = React.useState(false);
  const [note, setNote] = React.useState<string | null>(null);
  React.useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(null), 4500); return () => clearTimeout(t); }, [note]);
  const cols = useCols();
  const rows = (tab === "all" ? BRANDS : BRANDS.filter((b) => b.id === tab))
    .flatMap((b) => b.boxes.map((box) => ({ box, brand: b.name })))
    .sort((a, b) => (a.box.status === "works" ? -1 : b.box.status === "works" ? 1 : 0));
  const LIMIT = Math.max(cols * 2 - 1, 5);
  const items: React.ReactNode[] = (all ? rows : rows.slice(0, LIMIT)).map(({ box, brand }) => <BoxCard key={brand + box.name} box={box} brand={brand} onScan={onScan} soon={setNote} />);
  if (!all && rows.length > LIMIT) {
    items.push(
      <button key="more" onClick={() => setAll(true)} className="km-card flex aspect-[4.4/6.3] w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-input text-center hover:bg-accent">
        <span className="text-[24px] font-extrabold tabular-nums md:text-[28px]">+{rows.length - LIMIT}</span>
        <span className="text-[13px] font-semibold">Show all</span>
      </button>,
    );
  }
  const shelves: React.ReactNode[][] = [];
  for (let i = 0; i < items.length; i += cols) shelves.push(items.slice(i, i + cols));
  const brand = BRANDS.find((b) => b.id === tab);

  return (
    <section id="boxes" className="km-pantry relative scroll-mt-16">
      <div className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-[30px] font-extrabold leading-[1.08] tracking-[-0.03em] md:text-[48px]">Every box in the pantry.</h2>
          <p className="mt-5 text-[17px] leading-7 text-muted-foreground">
            <strong className="font-bold text-foreground">1 of {TOTAL_BOXES} boxes works today:</strong> Shan Special Bombay Biryani. The rest are lined up behind it, and get added one box at a time.
          </p>
        </div>

        {/* brand filter: plain toggle buttons (there are no separate tab panels) */}
        <div className="-mx-5 mt-10 overflow-x-auto px-5 md:mx-0 md:px-0">
          <div role="group" aria-label="Filter by brand" className="mx-auto flex w-max gap-1 border-b border-border">
            {[{ id: "all", name: "All", n: `${TOTAL_BOXES}` }, ...BRANDS.map((b) => ({ id: b.id, name: b.name, n: `${b.boxes.length}${b.complete ? "" : "+"}` }))].map((b) => (
              <button key={b.id} aria-pressed={tab === b.id} onClick={() => { setTab(b.id); setAll(false); }}
                className={cn("relative h-11 shrink-0 whitespace-nowrap px-3 text-[15px] font-semibold transition-colors",
                  tab === b.id ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
                {b.name} <span className="ml-1 tabular-nums text-muted-foreground">{b.n}</span>
                <span className={cn("absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-brand transition-opacity", tab === b.id ? "opacity-100" : "opacity-0")} />
              </button>
            ))}
          </div>
        </div>
        <p className="mt-4 min-h-5 text-center text-[13px] text-muted-foreground">{brand ? `Source: ${brand.source}` : ""}</p>

        <div key={tab + cols + String(all)} className="mt-8 flex flex-col gap-10 md:gap-14">
          {shelves.map((row, i) => (
            <Shelf key={i}>
              <div className="grid items-end gap-2.5 px-2 md:gap-4 md:px-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
                {row.map((card, j) => <div key={j} className="km-drop" style={{ ["--j" as any]: j }}>{card}</div>)}
              </div>
            </Shelf>
          ))}
        </div>
        {all && rows.length > LIMIT ? (
          <div className="sticky bottom-4 z-30 mt-10 flex justify-center">
            <button onClick={() => { setAll(false); document.getElementById("boxes")?.scrollIntoView({ behavior: "smooth" }); }}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-input bg-card/95 px-5 text-[14px] font-semibold shadow-lg backdrop-blur hover:bg-accent">
              Show less <span className="tabular-nums text-muted-foreground">· {rows.length} boxes</span>
            </button>
          </div>
        ) : null}
      </div>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-5">
        {note ? (
          <div className="km-tick pointer-events-auto max-w-sm rounded-md bg-foreground px-4 py-3 text-center text-background shadow-xl">
            <p className="text-[14px] font-bold">{note} is coming next</p>
            <p className="text-[13px] leading-[18px] opacity-80">Today the camera knows one box, Shan Special Bombay Biryani, and its recipe works without the box too.</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
