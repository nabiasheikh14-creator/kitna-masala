import * as React from "react";
import {
  ArrowRight, Camera, ChevronLeft, ChevronRight, ExternalLink, Pause, Play, RotateCcw, SlidersHorizontal, X, Columns2, ScanLine,
} from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Measure } from "./ui/measure";
import { IngredientList } from "./ui/ingredient-list";
import { Progress } from "./ui/progress";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "./ui/sheet";
import { cn } from "./ui/utils";
import { BRANDS, RECIPE, TOTAL_BOXES, WORKING, masala, qty, steps, type Box, type Settings } from "./data";
import { drawOverlay, setArEvents, startAr, stopAr } from "./ar";

/* ------------------------------------------------------------------ */
/* Routing and settings                                                */
/* ------------------------------------------------------------------ */
type Route = { name: "home" } | { name: "scan" } | { name: "recipe"; page: number };

function parse(): Route {
  const h = location.hash.replace(/^#\/?/, "");
  if (h === "scan") return { name: "scan" };
  const m = h.match(/^recipe(?:\/(\d))?$/);
  if (m) return { name: "recipe", page: Math.min(4, Number(m[1] || 0)) };
  return { name: "home" };
}
export const go = (path: string) => { location.hash = "#/" + path; };

function useRoute() {
  const [r, setR] = React.useState(parse);
  React.useEffect(() => {
    const on = () => { setR(parse()); window.scrollTo(0, 0); };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return r;
}

const KEY = "km-settings";
function useSettings(): [Settings, (s: Partial<Settings>) => void] {
  const [s, setS] = React.useState<Settings>(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) || ""); if (v.serves && v.spice) return v; } catch { /* first visit */ }
    return { serves: 4, spice: "normal" };
  });
  const update = (p: Partial<Settings>) => setS((old) => {
    const n = { ...old, ...p };
    try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* private mode */ }
    return n;
  });
  return [s, update];
}

/** Start the camera from the tap itself (iOS wants the gesture), then show the scanner. */
function openScanner() { document.documentElement.classList.add("km-scan"); startAr(); go("scan"); }

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */
function Logo({ className }: { className?: string }) {
  return <img src="img/logo.svg" alt="Kitna Masala?" className={cn("h-9 w-auto", className)} />;
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-[11px] font-bold uppercase leading-4 tracking-[0.12em] text-muted-foreground", className)}>{children}</p>;
}

function Urdu({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p dir="rtl" lang="ur" className={cn("font-urdu", className)}>{children}</p>;
}

/** Fades sections up as they scroll in. Does nothing for people who ask for less motion. */
function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={cn("km-reveal", shown && "km-in", className)}>{children}</div>;
}

function ServesPicker({ s, set, className }: { s: Settings; set: (p: Partial<Settings>) => void; className?: string }) {
  return (
    <div className={cn("grid gap-4", className)}>
      <div>
        <Label className="mb-2">Cooking for</Label>
        <ToggleGroup type="single" value={String(s.serves)} onValueChange={(v) => v && set({ serves: Number(v) })} className="grid grid-cols-4">
          {[1, 2, 4, 6].map((n) => <ToggleGroupItem key={n} value={String(n)} aria-label={`${n} people`}>{n}</ToggleGroupItem>)}
        </ToggleGroup>
      </div>
      <div>
        <Label className="mb-2">Spice</Label>
        <ToggleGroup type="single" value={s.spice} onValueChange={(v) => v && set({ spice: v as Settings["spice"] })} className="grid grid-cols-2">
          <ToggleGroupItem value="normal">As on the box</ToggleGroupItem>
          <ToggleGroupItem value="mild">Mild</ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Landing                                                             */
/* ------------------------------------------------------------------ */
function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
        <a href="#/" aria-label="Kitna Masala? Home"><Logo /></a>
        <nav className="flex items-center gap-1 md:gap-2">
          <a href="#how" className="hidden rounded-md px-3 py-2 text-sm font-semibold hover:bg-accent md:block">How it works</a>
          <a href="#boxes" className="hidden rounded-md px-3 py-2 text-sm font-semibold hover:bg-accent md:block">Boxes</a>
          <a href="#ammi" className="hidden rounded-md px-3 py-2 text-sm font-semibold hover:bg-accent md:block">Ammi's kitchen</a>
          <Button size="sm" onClick={openScanner} className="ml-2"><Camera /> Start camera</Button>
        </nav>
      </div>
    </header>
  );
}

function Hero({ s }: { s: Settings }) {
  const m = masala(s);
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-12 md:grid-cols-[1.1fr_1fr] md:gap-16 md:px-8 md:pb-28 md:pt-20">
      <div>
        <Reveal><Label className="text-brand-ink">A measuring helper for boxed masala</Label></Reveal>
        <Reveal delay={60}>
          <h1 className="mt-5 text-[52px] font-extrabold leading-[0.98] tracking-[-0.035em] sm:text-[68px] lg:text-[88px]">
            Kitna masala?<br /><span className="text-brand-ink">Bas itna.</span>
          </h1>
        </Reveal>
        <Reveal delay={120}><Urdu className="mt-4 text-[30px] leading-[60px] text-muted-foreground md:text-left md:[direction:rtl]">کتنا مصالحہ؟ بس اتنا۔</Urdu></Reveal>
        <Reveal delay={180}>
          <p className="mt-4 max-w-md text-[17px] leading-7 text-muted-foreground">
            Point your phone at the box. The camera marks how much of the sachet to use for the people you're cooking for. Then the recipe walks you through the rest, the way your mother would.
          </p>
        </Reveal>
        <Reveal delay={240}>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="brand" size="lg" onClick={openScanner}><Camera /> Start camera</Button>
            <Button variant="outline" size="lg" onClick={() => go("recipe")}>No box? See the recipe</Button>
          </div>
          <p className="mt-4 text-[13px] text-muted-foreground">Runs in your phone's browser. Nothing to install.</p>
        </Reveal>
      </div>

      <Reveal delay={120} className="relative mx-auto w-full max-w-[420px] md:max-w-none">
        <div className="relative rounded-xl bg-secondary p-8 md:p-12">
          <div className="relative mx-auto aspect-[4.4/6.3] w-[72%] overflow-hidden rounded-md shadow-[0_30px_60px_-20px_rgba(46,21,18,0.45)]">
            <img src="img/shan-bombay-biryani.jpg" alt="The front of a Shan Special Bombay Biryani box" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-foreground/35" />
            <div className="absolute inset-x-[30%] top-[9%] h-[28%] overflow-hidden rounded-md border-2 border-background bg-background/15 backdrop-blur-[2px]">
              <div className="absolute inset-x-0 bottom-0 bg-brand transition-[height] duration-700 ease-out" style={{ height: `${m.value * 100}%` }} />
            </div>
            <div className="absolute inset-x-[20%] border-t-2 border-dashed border-background transition-[top] duration-700 ease-out" style={{ top: `${9 + 28 * (1 - m.value)}%` }} />
          </div>
          <Measure
            fraction={m.fraction} value={m.value} grams={m.grams} serves={s.serves} tone={s.spice}
            className="absolute -bottom-8 -left-3 w-[86%] shadow-[0_20px_40px_-18px_rgba(46,21,18,0.35)] md:-left-10 md:w-[80%]"
          />
        </div>
      </Reveal>
    </section>
  );
}

function Stats() {
  const items = [
    { n: BRANDS.length, label: "Brands catalogued", sub: "Shan, National and Mehran" },
    { n: TOTAL_BOXES, label: "Boxes in the library", sub: "Biryani to haleem to BBQ" },
    { n: WORKING.length, label: "Box that works today", sub: `${WORKING[0].brand} ${WORKING[0].name}` },
  ];
  return (
    <section className="border-y border-border">
      <div className="mx-auto grid max-w-6xl divide-y divide-border px-5 md:grid-cols-3 md:divide-x md:divide-y-0 md:px-8">
        {items.map((it, i) => (
          <Reveal key={it.label} delay={i * 60} className="py-8 md:px-8 md:first:pl-0">
            <p className="text-[56px] font-extrabold leading-none tracking-[-0.03em] tabular-nums">{it.n}</p>
            <p className="mt-3 text-[15px] font-bold">{it.label}</p>
            <p className="text-sm text-muted-foreground">{it.sub}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function How() {
  const list = [
    { t: "Point at the box", d: "Hold your phone over the front of the box. The app finds it in a second or two, even at an angle." },
    { t: "Say how many", d: "Pick 1, 2, 4 or 6 people, and mild if you like. The share of the sachet is drawn right on the box." },
    { t: "Cook with Ammi", d: "Put the phone down. Each step says what the pot should look like, with timers and her photos to compare." },
  ];
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24 md:px-8 md:py-32">
      <Reveal className="max-w-2xl">
        <Label>How it works</Label>
        <h2 className="mt-4 text-[36px] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[48px]">
          The camera is for one moment. The rest is a recipe you can read.
        </h2>
        <p className="mt-5 text-[17px] leading-7 text-muted-foreground">
          A box serves 12. Most people cooking from one are cooking for 2 or 4, and the back of the box doesn't do the maths. That measuring moment is the only time the camera earns its place, so that's the only time it's on.
        </p>
      </Reveal>
      <ol className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
        {list.map((it, i) => (
          <Reveal key={it.t} delay={i * 80}>
            <li className="border-t-2 border-foreground pt-6">
              <p className="text-sm font-bold tabular-nums text-brand-ink">0{i + 1}</p>
              <h3 className="mt-3 text-[22px] font-bold leading-7 tracking-[-0.01em]">{it.t}</h3>
              <p className="mt-2 text-[15px] leading-6 text-muted-foreground">{it.d}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

function BoxCard({ box, brand }: { box: Box; brand: string }) {
  const works = box.status === "works";
  if (works) {
    return (
      <button onClick={openScanner} className="group relative aspect-[4.4/6.3] overflow-hidden rounded-lg text-left outline-none ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-ring">
        <img src="img/shan-bombay-biryani.jpg" alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/25 to-transparent" />
        <div className="absolute inset-x-0 top-0 p-3"><Badge variant="brand">Works now</Badge></div>
        <div className="absolute inset-x-0 bottom-0 p-3 text-background">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] opacity-80">{brand}</p>
          <p className="mt-1 text-[16px] font-bold leading-5">{box.name}</p>
          <p className="mt-2 flex items-center gap-1 text-[13px] font-semibold">Scan it <ArrowRight className="size-3.5" /></p>
        </div>
      </button>
    );
  }
  return (
    <div className="flex aspect-[4.4/6.3] flex-col justify-between rounded-lg border border-border bg-card p-3">
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{brand}</p>
      <div>
        <p className="text-[16px] font-bold leading-5 tracking-[-0.005em]">{box.name}</p>
        {box.urdu ? <Urdu className="mt-1 text-right text-[17px] leading-9 text-muted-foreground">{box.urdu}</Urdu> : null}
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[12px] text-muted-foreground">{box.range || "Masala"}</span>
        <Badge variant="outline" className="shrink-0">Coming next</Badge>
      </div>
    </div>
  );
}

function Library() {
  const [tab, setTab] = React.useState("all");
  const [all, setAll] = React.useState(false);
  const rows = (tab === "all" ? BRANDS : BRANDS.filter((b) => b.id === tab))
    .flatMap((b) => b.boxes.map((box) => ({ box, brand: b.name })))
    .sort((a, b) => (a.box.status === "works" ? -1 : b.box.status === "works" ? 1 : 0));
  const LIMIT = 11;
  const shown = all ? rows : rows.slice(0, LIMIT);
  const brand = BRANDS.find((b) => b.id === tab);
  return (
    <section id="boxes" className="scroll-mt-20 bg-card/60">
      <div className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <Label>The library</Label>
            <h2 className="mt-4 text-[36px] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[48px]">Every box in the cupboard.</h2>
            <p className="mt-5 text-[17px] leading-7 text-muted-foreground">
              {TOTAL_BOXES} boxes from {BRANDS.length} brands, listed so you can see where this is going. One works today. Each new box needs its front photographed and its recipe checked, so they're added one at a time.
            </p>
          </div>
        </Reveal>

        <Tabs value={tab} onValueChange={(v) => { setTab(v); setAll(false); }} className="mt-10">
          <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
            <TabsList>
              <TabsTrigger value="all">All <span className="ml-1.5 tabular-nums text-muted-foreground">{TOTAL_BOXES}</span></TabsTrigger>
              {BRANDS.map((b) => (
                <TabsTrigger key={b.id} value={b.id}>{b.name} <span className="ml-1.5 tabular-nums text-muted-foreground">{b.boxes.length}{b.complete ? "" : "+"}</span></TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>
        <p className="mt-4 min-h-5 text-[13px] text-muted-foreground">
          {brand ? `Source: ${brand.source}` : "The + means the brand makes more boxes than are listed here."}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-6">
          {shown.map(({ box, brand }) => <BoxCard key={brand + box.name} box={box} brand={brand} />)}
          {!all && rows.length > LIMIT ? (
            <button onClick={() => setAll(true)} className="flex aspect-[4.4/6.3] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input text-center hover:bg-accent">
              <span className="text-[28px] font-extrabold tabular-nums">+{rows.length - LIMIT}</span>
              <span className="text-sm font-semibold">Show all</span>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function AmmiSection() {
  return (
    <section id="ammi" className="scroll-mt-16 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-24 md:grid-cols-2 md:px-8 md:py-32">
        <Reveal>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand">Ammi's kitchen</p>
          <h2 className="mt-4 text-[36px] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[48px]">
            The box tells you what. Ammi tells you when.
          </h2>
          <p className="mt-5 text-[17px] leading-7 opacity-80">
            "Fry until the oil separates" means nothing the first time. Every step says what the pot should look like, and Compare puts your camera next to the same moment from a real kitchen, looping, so you can see if you're there yet.
          </p>
          <p className="mt-4 text-[15px] leading-6 opacity-60">For now the moments come from a home cook's video of this box. Ammi's own photos and tips are being added.</p>
          <Button variant="secondary" size="lg" className="mt-8" onClick={() => go("recipe/1")}>Try a step <ArrowRight /></Button>
        </Reveal>
        <Reveal delay={100}>
          <div className="grid grid-cols-2 gap-3">
            {["Your pot", "Same step"].map((t, i) => (
              <div key={t} className="relative aspect-[3/4] overflow-hidden rounded-lg border border-primary-foreground/15">
                {i === 0
                  ? <div className="flex h-full w-full items-center justify-center bg-black/30"><div className="km-frame aspect-square w-1/2" /></div>
                  : <div className="km-weave h-full w-full" />}
                <span className="absolute left-3 top-3 rounded-full bg-primary/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em]">{t}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] opacity-60">Look for: deep golden onions, and oil shining at the edges of the pan.</p>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-5 py-12 md:px-8">
      <div className="flex flex-col gap-6 border-t border-border pt-8 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo className="h-8" />
          <p className="mt-3 max-w-sm text-[13px] leading-5 text-muted-foreground">
            A student concept by Nabia Shaikh Nadeem. Not affiliated with Shan Foods, National Foods or Mehran. Brand names are used only to say which box the app reads.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="brand" onClick={openScanner}><Camera /> Start camera</Button>
        </div>
      </div>
    </footer>
  );
}

function Home({ s }: { s: Settings }) {
  return (
    <>
      <Nav />
      <main>
        <Hero s={s} />
        <Stats />
        <How />
        <Library />
        <AmmiSection />
      </main>
      <Footer />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scanner                                                             */
/* ------------------------------------------------------------------ */
function Scan({ s, set }: { s: Settings; set: (p: Partial<Settings>) => void }) {
  const [status, setStatus] = React.useState("Starting the camera…");
  const [phase, setPhase] = React.useState<"starting" | "looking" | "found" | "error">("starting");
  const sRef = React.useRef(s);
  sRef.current = s;

  React.useEffect(() => {
    document.documentElement.classList.add("km-scan");
    setArEvents({
      onStatus: setStatus,
      onReady: () => { setPhase("looking"); dispatchEvent(new Event("resize")); },
      onError: () => setPhase("error"),
      onFound: () => { drawOverlay(sRef.current); setPhase("found"); navigator.vibrate?.(30); },
      onLost: () => setPhase("looking"),
    });
    startAr(); // does nothing if the tap already started it
    return () => { setArEvents({}); stopAr(); document.documentElement.classList.remove("km-scan"); };
  }, []);

  React.useEffect(() => { drawOverlay(s); }, [s]);

  return (
    <div className="fixed inset-0 flex flex-col">
      <div className="flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent p-4 pb-10">
        <Button variant="secondary" size="icon" className="rounded-full" aria-label="Close the camera" onClick={() => go("")}><X /></Button>
        <span className="rounded-full bg-card/90 px-3 py-1.5 text-[13px] font-semibold backdrop-blur">
          {phase === "found" ? "Found it" : phase === "looking" ? "Looking for the box" : phase === "error" ? "Camera is off" : "Starting"}
        </span>
        <span className="size-10" />
      </div>

      <div className="flex flex-1 items-center justify-center px-8">
        {phase === "looking" ? (
          <div className="km-frame aspect-[4.4/6.3] w-[58%] max-w-[260px] rounded-lg" aria-hidden />
        ) : null}
        {phase === "starting" ? <p className="rounded-full bg-card/90 px-4 py-2 text-sm font-semibold">{status}</p> : null}
      </div>

      <div className="mx-auto w-full max-w-lg rounded-t-xl bg-card p-4 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(0,0,0,0.15)]">
        {phase === "error" ? (
          <Alert variant="destructive" className="mb-4">
            <AlertTitle>We couldn't open the camera</AlertTitle>
            <AlertDescription>
              Allow camera access for this site in your browser settings, then try again. On iPhone: Settings, Safari, Camera, Allow.
            </AlertDescription>
          </Alert>
        ) : phase !== "found" ? (
          <div className="mb-3 flex items-center gap-3">
            <img src="img/shan-bombay-biryani.jpg" alt="" className="h-12 w-[34px] rounded-sm object-cover" />
            <div>
              <p className="text-[15px] font-bold">Point at the front of the box</p>
              <p className="text-[13px] text-muted-foreground">Shan Special Bombay Biryani, in good light</p>
            </div>
          </div>
        ) : null}
        <div className="flex items-center gap-2">
          <ToggleGroup type="single" value={String(s.serves)} onValueChange={(v) => v && set({ serves: Number(v) })} className="grid flex-1 grid-cols-4" aria-label="Cooking for">
            {[1, 2, 4, 6].map((n) => <ToggleGroupItem key={n} value={String(n)} aria-label={`${n} people`}>{n}</ToggleGroupItem>)}
          </ToggleGroup>
          <ToggleGroup type="single" value={s.spice === "mild" ? "mild" : ""} onValueChange={(v) => set({ spice: v === "mild" ? "mild" : "normal" })}>
            <ToggleGroupItem value="mild" className="px-4">Mild</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <p className="mt-2 text-[12px] text-muted-foreground">Cooking for {s.serves} {s.serves === 1 ? "person" : "people"}{s.spice === "mild" ? ", mild" : ""}</p>
        <div className="mt-4 flex gap-2">
          {phase === "error"
            ? <Button variant="outline" size="lg" onClick={() => { setPhase("starting"); startAr(); }}><RotateCcw /> Retry</Button>
            : null}
          <Button variant={phase === "found" ? "default" : "outline"} size="lg" className="flex-1" onClick={() => go("recipe")}>
            {phase === "found" ? "Got it. Start cooking" : "Skip to the recipe"} <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Recipe                                                              */
/* ------------------------------------------------------------------ */
function useWakeLock() {
  React.useEffect(() => {
    let lock: any = null, gone = false;
    const get = async () => { try { lock = await (navigator as any).wakeLock?.request("screen"); } catch { /* not allowed */ } };
    const vis = () => { if (document.visibilityState === "visible" && !gone) get(); };
    get();
    document.addEventListener("visibilitychange", vis);
    return () => { gone = true; document.removeEventListener("visibilitychange", vis); lock?.release?.(); };
  }, []);
}

function StepTimer({ seconds, label }: { seconds: number; label: string }) {
  const [left, setLeft] = React.useState(seconds);
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    if (!on) return;
    const end = Date.now() + left * 1000;
    const t = setInterval(() => {
      const l = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) { setOn(false); navigator.vibrate?.([200, 100, 200]); }
    }, 250);
    return () => clearInterval(t);
  }, [on]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3">
      <div>
        <Label>{label}</Label>
        <p className={cn("text-[32px] font-extrabold leading-9 tabular-nums tracking-[-0.02em]", left === 0 && "text-brand-ink")}>{left === 0 ? "Done" : `${mm}:${ss}`}</p>
      </div>
      <div className="flex gap-2">
        {left !== seconds ? <Button variant="ghost" size="icon" aria-label="Reset timer" onClick={() => { setOn(false); setLeft(seconds); }}><RotateCcw /></Button> : null}
        {left > 0 ? <Button variant={on ? "outline" : "default"} onClick={() => setOn(!on)}>{on ? <><Pause /> Pause</> : <><Play /> Start</>}</Button> : null}
      </div>
    </div>
  );
}

/* The YouTube player, loaded once, only when Compare opens. */
let ytReady: Promise<any> | null = null;
function loadYouTube(): Promise<any> {
  const w = window as any;
  if (w.YT?.Player) return Promise.resolve(w.YT);
  if (!ytReady) {
    ytReady = new Promise((res, rej) => {
      w.onYouTubeIframeAPIReady = () => res(w.YT);
      const el = document.createElement("script");
      el.src = "https://www.youtube.com/iframe_api";
      el.onerror = () => { ytReady = null; rej(new Error("YouTube didn't load")); };
      document.head.appendChild(el);
    });
  }
  return ytReady;
}

/** One stage of the video, muted and looping, cropped to fill its panel. */
function VideoLoop({ clip }: { clip: [number, number] }) {
  const box = React.useRef<HTMLDivElement>(null);
  const slot = React.useRef<HTMLDivElement>(null);
  const [failed, setFailed] = React.useState(false);
  const [size, setSize] = React.useState({ w: 0, h: 0 });

  // Fill the panel like object-fit: cover, for a 9:16 short
  React.useEffect(() => {
    const el = box.current!;
    const fit = () => {
      const k = Math.max(el.clientWidth / 9, el.clientHeight / 16);
      setSize({ w: Math.ceil(9 * k), h: Math.ceil(16 * k) });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    let player: any, poll: any, gone = false;
    const [a, b] = clip;
    loadYouTube().then((YT) => {
      if (gone || !slot.current) return;
      player = new YT.Player(slot.current, {
        host: "https://www.youtube-nocookie.com",
        videoId: RECIPE.videoId,
        width: "100%", height: "100%",
        playerVars: { start: Math.floor(a), autoplay: 1, mute: 1, playsinline: 1, controls: 0, rel: 0, modestbranding: 1, disablekb: 1, iv_load_policy: 3, fs: 0 },
        events: {
          onReady: (e: any) => { e.target.mute(); e.target.seekTo(a, true); e.target.playVideo(); },
          onStateChange: (e: any) => { if (e.data === YT.PlayerState.ENDED) { e.target.seekTo(a, true); e.target.playVideo(); } },
          onError: () => setFailed(true),
        },
      });
      // Loop just this stage
      poll = setInterval(() => {
        const t = player?.getCurrentTime?.();
        if (typeof t === "number" && t > 0 && (t >= b || t < a - 0.5)) player.seekTo(a, true);
      }, 200);
    }).catch(() => setFailed(true));
    return () => { gone = true; clearInterval(poll); try { player?.destroy?.(); } catch { /* gone */ } };
  }, [clip[0], clip[1]]);

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden bg-black">
      {failed ? (
        <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm opacity-80">The video didn't load. Check your connection, or open it on YouTube.</p>
      ) : (
        <div className="km-yt pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: size.w, height: size.h }}>
          <div ref={slot} />
        </div>
      )}
    </div>
  );
}

function Compare({ look, refSrc, clip, onClose }: { look: string; refSrc: string; clip: [number, number]; onClose: () => void }) {
  const video = React.useRef<HTMLVideoElement>(null);
  const [err, setErr] = React.useState("");
  // Ammi's own photo of this stage, once she adds it. Until then, the video.
  const [hasAmmi, setHasAmmi] = React.useState(false);
  const [source, setSource] = React.useState<"video" | "ammi">("video");
  React.useEffect(() => {
    const img = new Image();
    img.onload = () => { setHasAmmi(true); setSource("ammi"); };
    img.src = refSrc;
  }, [refSrc]);

  React.useEffect(() => {
    let stream: MediaStream | null = null, dead = false;
    stopAr(); // the scanner never holds the camera while we do
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
        if (dead) { stream.getTracks().forEach((t) => t.stop()); return; }
        const v = video.current!;
        v.srcObject = stream;
        await v.play().catch(() => {});
      } catch (e: any) {
        setErr(e?.name === "NotAllowedError" ? "Camera access is blocked for this site. Allow it in your browser settings." : "Couldn't open the camera on this device.");
      }
    })();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", esc);
    return () => { dead = true; stream?.getTracks().forEach((t) => t.stop()); removeEventListener("keydown", esc); };
  }, []);

  const tag = "absolute left-3 top-3 rounded-full bg-foreground/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em]";
  return (
    <div role="dialog" aria-modal aria-label="Compare your pot" className="fixed inset-0 z-50 flex flex-col bg-foreground text-background">
      <div className="flex items-center justify-between p-4">
        <p className="text-[15px] font-bold">Compare your pot</p>
        <Button variant="secondary" size="icon" className="rounded-full" aria-label="Close" onClick={onClose}><X /></Button>
      </div>
      <div className="grid flex-1 grid-rows-2 gap-2 px-2 md:grid-cols-2 md:grid-rows-1">
        <div className="relative overflow-hidden rounded-lg bg-black">
          <video ref={video} playsInline muted autoPlay className="h-full w-full object-cover" />
          {err ? <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm">{err}</p> : null}
          <span className={tag}>Your pot</span>
        </div>
        <div className="relative overflow-hidden rounded-lg bg-black">
          {source === "ammi"
            ? <img src={refSrc} alt="Ammi's pot at this step" className="h-full w-full object-cover" />
            : <VideoLoop clip={clip} />}
          <span className={tag}>{source === "ammi" ? "Ammi's pot" : "Same step, in the video"}</span>
          {hasAmmi ? (
            <div className="absolute right-3 top-3 flex rounded-full bg-foreground/80 p-0.5 text-[11px] font-bold">
              {(["ammi", "video"] as const).map((k) => (
                <button key={k} onClick={() => setSource(k)} className={cn("rounded-full px-2.5 py-1", source === k && "bg-background text-foreground")}>{k === "ammi" ? "Ammi" : "Video"}</button>
              ))}
            </div>
          ) : null}
          {source === "video" ? (
            <a href={RECIPE.videoUrl} target="_blank" rel="noopener" className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-foreground/80 px-2.5 py-1 text-[11px] font-semibold">
              {RECIPE.videoCredit} <ExternalLink className="size-3" />
            </a>
          ) : null}
        </div>
      </div>
      <div className="p-4 pb-[max(16px,env(safe-area-inset-bottom))]">
        <Label className="text-background/60">Look for</Label>
        <p className="mt-1 text-[17px] font-semibold leading-6">{look}</p>
      </div>
    </div>
  );
}

function Recipe({ page, s, set }: { page: number; s: Settings; set: (p: Partial<Settings>) => void }) {
  useWakeLock();
  const [settings, setSettings] = React.useState(false);
  const [compare, setCompare] = React.useState(false);
  const m = masala(s);
  const f = s.serves / RECIPE.sachetServes;
  const all = steps(f);
  const total = all.length;
  const step = page > 0 ? all[page - 1] : null;
  React.useEffect(() => setCompare(false), [page]);

  return (
    <div className="mx-auto flex min-h-[100svh] max-w-xl flex-col">
      <header className="sticky top-0 z-20 bg-background/90 px-5 pb-3 pt-4 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" className="-ml-2" onClick={() => go("")}><ChevronLeft /> Home</Button>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={openScanner}><ScanLine /> Measure again</Button>
            <Button variant="outline" size="icon" aria-label="Change servings and spice" onClick={() => setSettings(true)}><SlidersHorizontal /></Button>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <Progress value={(page / total) * 100} className="h-1" />
          <span className="shrink-0 text-[12px] font-semibold tabular-nums text-muted-foreground">{page === 0 ? "Ingredients" : `Step ${page} of ${total}`}</span>
        </div>
      </header>

      <main key={page} className="km-page flex-1 px-5 pb-8 pt-4">
        {page === 0 ? (
          <>
            <Label className="text-brand-ink">{RECIPE.brand}</Label>
            <h1 className="mt-2 text-[34px] font-extrabold leading-[1.05] tracking-[-0.025em]">{RECIPE.name}</h1>
            <Urdu className="mt-1 text-[22px] leading-[44px] text-muted-foreground">{RECIPE.urdu}</Urdu>
            <Measure className="mt-6" fraction={m.fraction} value={m.value} grams={m.grams} serves={s.serves} tone={s.spice} urdu={m.urdu} />
            {s.spice === "mild" ? (
              <Alert variant="tip" className="mt-3">
                <AlertTitle>Add a little salt</AlertTitle>
                <AlertDescription>The salt is in the masala, so using less masala means less salt. Taste before the rice goes in.</AlertDescription>
              </Alert>
            ) : null}
            <h2 className="mb-3 mt-8 text-[20px] font-bold">You'll need</h2>
            <IngredientList
              items={[
                { name: `${RECIPE.brand} masala`, qty: `${m.fraction} sachet`, note: `About ${m.grams} g`, highlight: true },
                ...RECIPE.ingredients.map((i) => ({ name: i.name, qty: qty(i, s), note: i.note })),
              ]}
            />
            <p className="mt-3 text-[13px] text-muted-foreground">Scaled from the box: one sachet feeds {RECIPE.sachetServes}.</p>
            <a href={RECIPE.videoUrl} target="_blank" rel="noopener" className="mt-6 flex items-center justify-between gap-4 rounded-lg border border-border bg-card px-4 py-3 hover:bg-accent">
              <span>
                <span className="flex items-center gap-2 text-[15px] font-semibold"><Play className="size-4" /> {RECIPE.videoLabel}</span>
                <span className="mt-0.5 block text-[13px] text-muted-foreground">A one-minute short by {RECIPE.videoCredit}</span>
              </span>
              <ExternalLink className="size-4 shrink-0 text-muted-foreground" />
            </a>
          </>
        ) : step ? (
          <>
            <Label>Step {page}</Label>
            <h1 className="mt-2 text-[32px] font-extrabold leading-[1.08] tracking-[-0.025em]">{step.title}</h1>
            <Urdu className="mt-1 text-[20px] leading-10 text-muted-foreground">{step.ur}</Urdu>
            <p className="mt-5 text-[18px] leading-8">{step.body}</p>
            {step.timer ? <div className="mt-6"><StepTimer key={page} seconds={step.timer} label={step.timerLabel || "Timer"} /></div> : null}
            <Alert variant="lookFor" className="mt-4">
              <AlertTitle>Look for</AlertTitle>
              <AlertDescription>{step.look}</AlertDescription>
            </Alert>
            {step.tip ? (
              <Alert variant="tip" className="mt-3"><AlertTitle>Ammi says</AlertTitle><AlertDescription>{step.tip}</AlertDescription></Alert>
            ) : null}
            <Button variant="outline" size="lg" className="mt-4 w-full" onClick={() => setCompare(true)}><Columns2 /> Compare your pot</Button>
            {page === total ? (
              <div className="mt-10 border-t border-border pt-6">
                <p className="text-[22px] font-extrabold tracking-[-0.01em]">That's it. Khana tayyar hai.</p>
                <a href={RECIPE.videoUrl} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4">
                  {RECIPE.videoLabel} <ExternalLink className="size-3.5" />
                </a>
                <p className="mt-1 text-[13px] text-muted-foreground">Shan Bombay Biryani, start to finish, by {RECIPE.videoCredit}.</p>
              </div>
            ) : null}
          </>
        ) : null}
      </main>

      <footer className="sticky bottom-0 grid grid-cols-2 gap-3 border-t border-border bg-background/95 px-5 py-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-md">
        <Button variant="outline" size="lg" disabled={page === 0} onClick={() => go(page - 1 ? `recipe/${page - 1}` : "recipe")}><ChevronLeft /> Back</Button>
        {page < total
          ? <Button size="lg" onClick={() => go(`recipe/${page + 1}`)}>{page === 0 ? "Start cooking" : "Next step"} <ChevronRight /></Button>
          : <Button size="lg" onClick={() => go("")}>Done</Button>}
      </footer>

      <Sheet open={settings} onOpenChange={setSettings}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>Cooking for</SheetTitle>
            <SheetDescription>Every amount in the recipe changes to match.</SheetDescription>
          </SheetHeader>
          <ServesPicker s={s} set={set} className="mt-4" />
          <Button size="lg" className="mt-6 w-full" onClick={() => setSettings(false)}>Done</Button>
        </SheetContent>
      </Sheet>

      {compare && step ? <Compare look={step.look} refSrc={step.ref} clip={step.clip} onClose={() => setCompare(false)} /> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
export default function App() {
  const route = useRoute();
  const [s, set] = useSettings();
  // Leaving the scanner by any route always gives the camera back
  React.useEffect(() => { if (route.name !== "scan") stopAr(); }, [route.name]);
  if (route.name === "scan") return <Scan s={s} set={set} />;
  if (route.name === "recipe") return <Recipe page={route.page} s={s} set={set} />;
  return <Home s={s} />;
}
