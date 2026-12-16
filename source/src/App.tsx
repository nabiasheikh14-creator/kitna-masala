import * as React from "react";
import {
  ArrowRight, Bell, Camera, ChevronLeft, ChevronRight, ExternalLink, Minus, Pause, Play, Plus, RotateCcw, SlidersHorizontal, Timer as TimerIcon, X, Columns2, ScanLine,
} from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Measure } from "./ui/measure";
import { Amount, Frac } from "./ui/frac";
import * as T from "./timers";
import { IngredientList } from "./ui/ingredient-list";
import { Progress } from "./ui/progress";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "./ui/sheet";
import { cn } from "./ui/utils";
import { BRANDS, MAX_SERVES, RECIPE, TOTAL_BOXES, WORKING, masala, qty, steps, type Box, type Settings } from "./data";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { CompareSection } from "./CompareSection";
import { Library } from "./Library";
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

/** Step text with **bold** for what you need to catch at a glance. */
function Rich({ text }: { text: string }) {
  return <>{text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i} className="font-bold text-foreground">{part}</strong> : part))}</>;
}

/** Two clear choices, one always selected: the box's own heat, or half the masala. */
function SpiceSwitch({ s, set }: { s: Settings; set: (p: Partial<Settings>) => void }) {
  return (
    <ToggleGroup type="single" value={s.spice} onValueChange={(v) => v && set({ spice: v as Settings["spice"] })} className="grid grid-cols-2" aria-label="Spice">
      <ToggleGroupItem value="normal" className="h-11">Full spice</ToggleGroupItem>
      <ToggleGroupItem value="mild" className="h-11">Mild</ToggleGroupItem>
    </ToggleGroup>
  );
}

/** People, 1 to 12: a box is two sachets of 6. */
function ServesStepper({ s, set }: { s: Settings; set: (p: Partial<Settings>) => void }) {
  const n = s.serves;
  const step = (d: number) => set({ serves: Math.min(MAX_SERVES, Math.max(1, n + d)) });
  return (
    <div className="flex items-center justify-between rounded-md border border-input bg-card" role="group" aria-label="Cooking for">
      <Button variant="ghost" size="icon" className="size-11 rounded-r-none" aria-label="One fewer person" disabled={n <= 1} onClick={() => step(-1)}><Minus /></Button>
      <p className="text-[15px] font-bold tabular-nums" aria-live="polite">{n} {n === 1 ? "person" : "people"}</p>
      <Button variant="ghost" size="icon" className="size-11 rounded-l-none" aria-label="One more person" disabled={n >= MAX_SERVES} onClick={() => step(1)}><Plus /></Button>
    </div>
  );
}

function ServesPicker({ s, set, className }: { s: Settings; set: (p: Partial<Settings>) => void; className?: string }) {
  return (
    <div className={cn("grid gap-4", className)}>
      <div>
        <Label className="mb-2">Cooking for</Label>
        <ServesStepper s={s} set={set} />
      </div>
      <div>
        <Label className="mb-2">Spice</Label>
        <SpiceSwitch s={s} set={set} />
        {s.spice === "mild" ? <p className="mt-2 text-[12.5px] text-muted-foreground">Mild uses half the masala. The salt is in the masala, so add a little salt.</p> : null}
      </div>
      <label className="flex min-h-11 items-center justify-between gap-4">
        <span>
          <span className="block text-[15px] font-semibold">Show Urdu</span>
          <span className="block text-[13px] text-muted-foreground">Each step in Urdu too, for whoever's cooking with you</span>
        </span>
        <input type="checkbox" className="km-switch" checked={!!s.urdu} onChange={(e) => set({ urdu: e.target.checked })} />
      </label>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Landing                                                             */
/* ------------------------------------------------------------------ */
function Nav() {
  const [solid, setSolid] = React.useState(false);
  React.useEffect(() => {
    const on = () => setSolid(scrollY > innerHeight * 0.6);
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <header className={cn("fixed inset-x-0 top-0 z-30 transition-[background-color,border-color,color] duration-300",
      solid ? "border-b border-border/70 bg-background/85 text-foreground backdrop-blur-md" : "border-b border-transparent text-primary-foreground")}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
        <a href="#/" aria-label="Kitna Masala? Home" className="flex min-h-11 items-center"><Logo /></a>
        <nav className="flex items-center gap-1 md:gap-2">
          <Button size="sm" variant={solid ? "default" : "brand"} className="max-md:h-11" onClick={openScanner}><Camera /> Start camera</Button>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
      <div className="flex flex-col gap-6 border-t border-border pt-10 sm:flex-row sm:items-center sm:gap-10">
        <Logo className="h-20 shrink-0 md:h-28" />
        <p className="max-w-md text-[14px] leading-6 text-muted-foreground">
          A student concept by Nabia Shaikh Nadeem. Not affiliated with Shan Foods, National Foods or Mehran. Brand names are used only to say which box the app reads.
          <span className="mt-2 block text-[12px] leading-5">Product photos © Shan Foods and National Foods, shown from their own websites (shanfoods.com, nfoods.com). Box photo of Shan Special Bombay Biryani by the author.</span>
        </p>
      </div>
    </footer>
  );
}

function Home({ s, set }: { s: Settings; set: (p: Partial<Settings>) => void }) {
  return (
    <>
      <Nav />
      <main>
        <Hero s={s} set={set} onStart={openScanner} onRecipe={() => go("recipe")} />
        <HowItWorks />
        <Library onScan={openScanner} />
        <CompareSection onTry={() => go("recipe/1")} />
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
  const [stuck, setStuck] = React.useState(false);
  const sRef = React.useRef(s);
  sRef.current = s;

  React.useEffect(() => {
    document.documentElement.classList.add("km-scan");
    setArEvents({
      onStatus: setStatus,
      onReady: () => { setPhase("looking"); dispatchEvent(new Event("resize")); },
      onError: () => setPhase("error"),
      onFound: () => { drawOverlay(sRef.current); setPhase("found"); setStuck(false); navigator.vibrate?.(30); },
      onLost: () => setPhase("looking"),
    });
    startAr(); // does nothing if the tap already started it
    return () => { setArEvents({}); stopAr(); document.documentElement.classList.remove("km-scan"); };
  }, []);

  // 8 seconds of looking with nothing found: say why, and offer the way out
  React.useEffect(() => {
    if (phase !== "looking") return;
    const t = setTimeout(() => setStuck(true), 8000);
    return () => clearTimeout(t);
  }, [phase]);

  React.useEffect(() => { drawOverlay(s); }, [s]);

  const pill = phase === "found" ? "Found it" : phase === "looking" ? "Looking for the box" : phase === "error" ? "Camera is off" : "Starting";
  return (
    <main aria-label="Camera" className="fixed inset-0 flex flex-col">
      <div className="flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent p-4 pb-10">
        <Button variant="secondary" size="icon" className="size-11 rounded-full" aria-label="Close the camera" onClick={() => go("")}><X /></Button>
        <span aria-live="polite" className="rounded-full bg-card/90 px-3 py-1.5 text-[13px] font-semibold backdrop-blur">{pill}</span>
        <span className="size-11" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8">
        {phase === "looking" ? (
          <div className="km-frame aspect-[4.4/6.3] w-[58%] max-w-[260px] rounded-lg" aria-hidden />
        ) : null}
        {phase === "starting" ? (
          <div className="w-56 rounded-md bg-card/90 px-4 py-3 text-center" role="status">
            <p className="text-sm font-semibold">{status}</p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-foreground/10"><div className="km-indeterminate h-full w-1/3 rounded-full bg-brand" /></div>
          </div>
        ) : null}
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
          <div className="mb-3 flex items-center gap-3" aria-live="polite">
            <img src="img/shan-bombay-biryani.jpg" alt="The front of the Shan Special Bombay Biryani box" className="h-12 w-[34px] shrink-0 rounded-sm object-cover" />
            {stuck ? (
              <div>
                <p className="text-[15px] font-bold">Still looking?</p>
                <p className="text-[13px] leading-[18px] text-muted-foreground">It only knows this box for now: Shan Special Bombay Biryani. Try brighter light and hold the whole front in view, or see the recipe instead.</p>
              </div>
            ) : (
              <div>
                <p className="text-[15px] font-bold">Point at the front of the box</p>
                <p className="text-[13px] text-muted-foreground">Shan Special Bombay Biryani, in good light</p>
              </div>
            )}
          </div>
        ) : null}
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2">
          <span className="text-[13px] font-semibold text-muted-foreground">People</span>
          <ServesStepper s={s} set={set} />
          <span className="text-[13px] font-semibold text-muted-foreground">Spice</span>
          <SpiceSwitch s={s} set={set} />
        </div>
        {s.spice === "mild" ? <p className="mt-2 text-[12.5px] text-muted-foreground">Mild uses half the masala, and the salt is in the masala, so you'll add a little salt.</p> : null}
        <div className="mt-4 flex gap-2">
          {phase === "error"
            ? <Button variant="outline" size="lg" onClick={() => { setPhase("starting"); startAr(); }}><RotateCcw /> Retry</Button>
            : null}
          <Button variant={phase === "found" || stuck ? "default" : "outline"} size="lg" className="h-12 flex-1" onClick={() => go("recipe")}>
            See the recipe <ArrowRight />
          </Button>
        </div>
      </div>
    </main>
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

function StepTimer({ step, seconds, label }: { step: number; seconds: number; label: string }) {
  T.ensure(step, label, seconds);
  const t = T.useTimers().find((x) => x.step === step)!;
  const on = t.endAt !== null, finished = t.left === 0;
  return (
    <div className={cn("flex items-center justify-between rounded-lg border bg-card px-4 py-3", finished ? "border-brand" : "border-border")}>
      <div>
        <Label>{label}</Label>
        <p className={cn("text-[32px] font-extrabold leading-9 tabular-nums tracking-[-0.02em]", finished && "text-brand-ink")} aria-live={finished ? "assertive" : "off"}>
          {finished ? "Time's up" : T.fmt(t.left)}
        </p>
      </div>
      <div className="flex gap-2">
        {t.left !== seconds ? <Button variant="ghost" size="icon" className="size-11" aria-label="Reset timer" onClick={() => T.reset(step)}><RotateCcw /></Button> : null}
        {!finished ? <Button variant={on ? "outline" : "default"} className="h-11" onClick={() => (on ? T.pause(step) : T.start(step))}>{on ? <><Pause /> Pause</> : <><Play /> Start</>}</Button> : null}
      </div>
    </div>
  );
}

/** Timers running on other steps, and any that just ended, shown on every page of the recipe. */
function TimerBar({ page, steps: all }: { page: number; steps: { title: string }[] }) {
  const list = T.useTimers();
  const done = list.filter((t) => t.done);
  const running = list.filter((t) => t.endAt !== null && t.step !== page);
  if (!done.length && !running.length) return null;
  return (
    <div className="mt-3 flex flex-col gap-2">
      {done.map((t) => (
        <div key={"d" + t.step} role="alert" className="km-timesup flex items-center justify-between gap-3 rounded-md bg-brand px-3 py-2 text-brand-foreground">
          <span className="flex items-center gap-2 text-[14px] font-extrabold"><Bell className="size-4" /> Time's up: {t.label.split(" · ")[0]}</span>
          <span className="flex gap-1">
            {t.step !== page ? <Button size="sm" variant="ghost" className="h-11 text-brand-foreground hover:bg-black/10" onClick={() => go(`recipe/${t.step}`)}>Step {t.step}</Button> : null}
            <Button size="sm" variant="ghost" className="h-11 text-brand-foreground hover:bg-black/10" onClick={() => T.acknowledge(t.step)}>OK</Button>
          </span>
        </div>
      ))}
      {running.map((t) => (
        <button key={"r" + t.step} onClick={() => go(`recipe/${t.step}`)} className="flex min-h-11 items-center justify-between rounded-md bg-foreground px-3 text-background">
          <span className="flex items-center gap-2 text-[14px] font-semibold"><TimerIcon className="size-4" /> {t.label.split(" · ")[0]} · Step {t.step}</span>
          <span className="text-[16px] font-extrabold tabular-nums">{T.fmt(t.left)}</span>
        </button>
      ))}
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

/** One frame of the video, held still: the moment this step is done. */
function VideoStill({ at }: { at: number }) {
  const box = React.useRef<HTMLDivElement>(null);
  const slot = React.useRef<HTMLDivElement>(null);
  const [failed, setFailed] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const [size, setSize] = React.useState({ w: 0, h: 0 });

  React.useEffect(() => {
    const el = box.current!;
    const fit = () => {
      // Cover the panel and push the bottom fifth (YouTube's title, channel and progress bar) below it
      const k = Math.max(el.clientWidth / 9, el.clientHeight / 0.8 / 16);
      setSize({ w: Math.ceil(9 * k), h: Math.ceil(16 * k) });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    let player: any, gone = false, poll: any, safety: any;
    const from = Math.max(0, at - 2.5);
    setHeld(false);
    loadYouTube().then((YT) => {
      if (gone || !slot.current) return;
      player = new YT.Player(slot.current, {
        host: "https://www.youtube-nocookie.com",
        videoId: RECIPE.videoId,
        width: "100%", height: "100%",
        playerVars: { start: Math.floor(from), autoplay: 1, mute: 1, playsinline: 1, controls: 0, rel: 0, modestbranding: 1, disablekb: 1, iv_load_policy: 3, fs: 0 },
        events: {
          onReady: (e: any) => {
            e.target.mute(); e.target.seekTo(from, true); e.target.playVideo();
            // If playback stalls, jump straight to the frame and show it anyway
            safety = setTimeout(() => { if (gone) return; clearInterval(poll); try { e.target.seekTo(at, true); e.target.pauseVideo(); } catch { /* */ } setHeld(true); }, 5000);
          },
          // A frame only shows once the video has played, so play, then hold it
          onStateChange: (e: any) => {
            // Play hidden for a moment so YouTube's own title fades, then stop on the frame
            if (e.data === YT.PlayerState.PLAYING && !poll) {
              poll = setInterval(() => {
                if ((e.target.getCurrentTime?.() ?? 0) >= at - 0.05) { clearInterval(poll); clearTimeout(safety); e.target.pauseVideo(); setTimeout(() => !gone && setHeld(true), 400); }
              }, 50);
            }
          },
          onError: () => setFailed(true),
        },
      });
    }).catch(() => setFailed(true));
    return () => { gone = true; clearInterval(poll); clearTimeout(safety); try { player?.destroy?.(); } catch { /* gone */ } };
  }, [at]);

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden bg-black">
      {failed ? (
        <p className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm opacity-80">The picture didn't load. Check your connection.</p>
      ) : (
        <>
          <div className={cn("km-yt pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 transition-opacity duration-300", held ? "opacity-100" : "opacity-0")} style={{ width: size.w, height: size.h }}>
            <div ref={slot} />
          </div>
          {held ? null : <div className="absolute inset-x-6 top-1/2 h-1 overflow-hidden rounded-full bg-background/15" aria-hidden><div className="km-indeterminate h-full w-1/3 rounded-full bg-brand" /></div>}
        </>
      )}
    </div>
  );
}

function Compare({ look, refSrc, still, onClose }: { look: string; refSrc: string; still: number; onClose: () => void }) {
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

  const [needTap, setNeedTap] = React.useState(false);
  const streamRef = React.useRef<MediaStream | null>(null);
  const openCamera = React.useCallback(async (tries = 4) => {
    setErr(""); setNeedTap(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      if (!video.current) { stream.getTracks().forEach((t) => t.stop()); return; }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = stream;
      const v = video.current;
      v.srcObject = stream;
      v.muted = true;
      try { await v.play(); } catch { setNeedTap(true); }
    } catch (e: any) {
      const name = e?.name || "Error";
      // The scanner may still be letting go of the camera: wait and try again
      if (tries > 1 && (name === "NotReadableError" || name === "AbortError" || name === "OverconstrainedError")) {
        await new Promise((r) => setTimeout(r, 600));
        return openCamera(tries - 1);
      }
      if (name === "NotAllowedError") setErr("Camera access is blocked for this site. In Safari, tap aA in the address bar, then Website Settings, then allow Camera.");
      else { setErr(`Couldn't open the camera (${name}).`); setNeedTap(true); }
    }
  }, []);

  React.useEffect(() => {
    let dead = false;
    stopAr(); // the scanner never holds the camera while we do
    const t = setTimeout(() => !dead && openCamera(), 250);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; dead = true; clearTimeout(t); streamRef.current?.getTracks().forEach((tr) => tr.stop()); streamRef.current = null; removeEventListener("keydown", esc); };
  }, []);

  const tag = "absolute left-3 top-3 rounded-full bg-foreground/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em]";
  return (
    <div role="dialog" aria-modal aria-label="Compare your pot" className="fixed inset-x-0 top-0 z-50 flex h-[100dvh] flex-col overflow-hidden bg-foreground text-background">
      <div className="flex shrink-0 items-center justify-between px-4 py-2">
        <p className="text-[15px] font-bold">Compare your pot</p>
        <Button variant="secondary" size="icon" className="size-11 rounded-full" aria-label="Close" onClick={onClose}><X /></Button>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-[minmax(0,1fr)] gap-2 px-2">
        <div className="relative overflow-hidden rounded-lg bg-black">
          <video ref={video} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" />
          {err || needTap ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-sm">
              {err ? <p>{err}</p> : null}
              {needTap ? <Button variant="secondary" className="h-11" onClick={() => openCamera()}><Camera /> Start camera</Button> : null}
            </div>
          ) : null}
          <span className={tag}>Your pot</span>
        </div>
        <div className="relative overflow-hidden rounded-lg bg-black">
          {source === "ammi"
            ? <img src={refSrc} alt="Ammi's pot at this step" className="absolute inset-0 h-full w-full object-cover" />
            : <VideoStill at={still} />}
          <span className={tag}>{source === "ammi" ? "Ammi's pot" : "How it should look"}</span>
          {hasAmmi ? (
            <div className="absolute right-3 top-3 flex rounded-full bg-foreground/80 p-0.5 text-[11px] font-bold">
              {(["ammi", "video"] as const).map((k) => (
                <button key={k} onClick={() => setSource(k)} className={cn("rounded-full px-2.5 py-1", source === k && "bg-background text-foreground")}>{k === "ammi" ? "Ammi" : "Other cook"}</button>
              ))}
            </div>
          ) : null}
          {source === "video" ? (
            <a href={RECIPE.videoUrl} target="_blank" rel="noopener" className="absolute inset-x-2 bottom-2 inline-flex min-h-11 items-center justify-center gap-1 rounded-full bg-foreground/80 px-3 text-center text-[11px] font-semibold leading-tight">
              {RECIPE.videoCredit} <ExternalLink className="size-3" />
            </a>
          ) : null}
        </div>
      </div>
      <div className="shrink-0 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
        <Label className="text-background/60">Look for</Label>
        <p className="mt-0.5 text-[15px] font-semibold leading-5">{look}</p>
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
  const unit = m.whole > 1 || (m.whole && m.den > 1) ? "sachets" : "sachet";
  React.useEffect(() => setCompare(false), [page]);

  return (
    <div className="mx-auto flex min-h-[100svh] max-w-xl flex-col">
      <header className="sticky top-0 z-20 bg-background/90 px-5 pb-3 pt-3 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" className="-ml-2 h-11" onClick={() => go("")}><ChevronLeft /> Home</Button>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" className="h-11" onClick={openScanner}><ScanLine /> Measure again</Button>
            <Button variant="outline" size="icon" className="size-11" aria-label="Change people, spice and language" onClick={() => setSettings(true)}><SlidersHorizontal /></Button>
          </div>
        </div>
        {/* where you are, and a way to jump to any step */}
        <nav aria-label="Recipe steps" className="mt-1 flex items-center gap-1">
          {["Ingredients", ...all.map((_, i) => `Step ${i + 1}`)].map((name, i) => (
            <button key={name} onClick={() => go(i ? `recipe/${i}` : "recipe")} aria-label={name} aria-current={i === page ? "step" : undefined}
              className="group flex h-11 flex-1 flex-col justify-center">
              <span className={cn("h-1 rounded-full transition-colors", i < page ? "bg-foreground" : i === page ? "bg-brand" : "bg-foreground/15 group-hover:bg-foreground/30")} />
            </button>
          ))}
          <span className="ml-2 shrink-0 text-[12px] font-semibold tabular-nums text-muted-foreground">{page === 0 ? "Ingredients" : `Step ${page} of ${total}`}</span>
        </nav>
        <TimerBar page={page} steps={all} />
      </header>

      <main key={page} className="km-page flex-1 px-5 pb-8 pt-4">
        {page === 0 ? (
          <>
            <Label className="text-brand-ink">{RECIPE.brand}</Label>
            <h1 className="mt-2 text-[34px] font-extrabold leading-[1.05] tracking-[-0.025em]">{RECIPE.name}</h1>
            {s.urdu ? <Urdu className="mt-1 text-[22px] leading-[44px] text-muted-foreground">{RECIPE.urdu}</Urdu> : null}
            <Measure className="mt-6" fraction={<Amount whole={m.whole} num={m.num} den={m.den} />} unit={unit}
              value={m.whole && m.den === 1 ? 1 : m.rem} grams={m.grams} serves={s.serves} tone={s.spice} urdu={s.urdu ? m.urdu : undefined} />
            {m.whole && m.den > 1 ? <p className="mt-2 text-[13px] text-muted-foreground">Use one whole sachet, then cut the second at the line.</p> : null}
            <h2 className="mb-3 mt-8 text-[20px] font-bold">You'll need</h2>
            <IngredientList
              items={[
                { name: `${RECIPE.brand} masala`, qty: `${m.fraction} ${unit}`, note: `About ${m.grams} g`, highlight: true },
                ...(s.spice === "mild" ? [{ name: "Extra salt", qty: "1/4 tsp", note: "Mild uses half the masala, and the salt is in it. Start here and taste after step 2" }] : []),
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
            {s.urdu ? <Urdu className="mt-1 text-[20px] leading-10 text-muted-foreground">{step.ur}</Urdu> : null}
            <p className="mt-5 text-[18px] leading-8 text-foreground/85"><Rich text={step.body} /></p>
            {step.timer ? <div className="mt-6"><StepTimer step={page} seconds={step.timer} label={step.timerLabel || "Timer"} /></div> : null}
            <Alert variant="lookFor" className="mt-4">
              <AlertTitle>Look for</AlertTitle>
              <AlertDescription>{step.look}</AlertDescription>
            </Alert>
            {step.tip ? (
              <Alert variant="tip" className="mt-3"><AlertTitle>Ammi says</AlertTitle><AlertDescription>{step.tip}</AlertDescription></Alert>
            ) : null}
            <Button variant="outline" size="lg" className="mt-4 h-12 w-full" onClick={() => setCompare(true)}><Columns2 /> Compare your pot</Button>
            {page === total ? (
              <div className="mt-10 rounded-lg bg-foreground px-5 py-6 text-background">
                <p className="text-[26px] font-extrabold leading-8 tracking-[-0.02em]">Khana tayyar hai.</p>
                <p className="mt-2 text-[15px] leading-6 opacity-80">Plate it while it's hot. Next time you open this, it'll remember you cook for {s.serves}{s.spice === "mild" ? ", mild" : ""}.</p>
                <a href={RECIPE.videoUrl} target="_blank" rel="noopener" className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline underline-offset-4">
                  {RECIPE.videoLabel} <ExternalLink className="size-3.5" />
                </a>
              </div>
            ) : null}
          </>
        ) : null}
      </main>

      <footer className="sticky bottom-0 grid grid-cols-2 gap-3 border-t border-border bg-background/95 px-5 py-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-md">
        <Button variant="outline" size="lg" className="h-12" disabled={page === 0} onClick={() => go(page - 1 ? `recipe/${page - 1}` : "recipe")}><ChevronLeft /> Back</Button>
        {page < total
          ? <Button size="lg" className="h-12" onClick={() => go(`recipe/${page + 1}`)}>{page === 0 ? "Start cooking" : "Next step"} <ChevronRight /></Button>
          : <Button size="lg" className="h-12" onClick={() => go("")}>Done</Button>}
      </footer>

      <Sheet open={settings} onOpenChange={setSettings}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>Your settings</SheetTitle>
            <SheetDescription>Every amount in the recipe changes to match.</SheetDescription>
          </SheetHeader>
          <ServesPicker s={s} set={set} className="mt-4" />
          <Button size="lg" className="mt-6 h-12 w-full" onClick={() => setSettings(false)}>Done</Button>
        </SheetContent>
      </Sheet>

      {compare && step ? <Compare look={step.look} refSrc={step.ref} still={step.still} onClose={() => setCompare(false)} /> : null}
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
  return <Home s={s} set={set} />;
}
