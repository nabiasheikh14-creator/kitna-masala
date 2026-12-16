/* Cooking timers that belong to the recipe, not to a page: a stir-fry started on step 2
   keeps running while you read step 3. When one ends: a chime (iPhone Safari can't vibrate),
   and a "Time's up" banner on whichever step is open. */
import * as React from "react";

export interface Timer { step: number; label: string; total: number; left: number; endAt: number | null; done: boolean }

const timers = new Map<number, Timer>();
const listeners = new Set<() => void>();
let version = 0;
let tick: ReturnType<typeof setInterval> | null = null;
let audio: AudioContext | null = null;

const emit = () => { version++; listeners.forEach((l) => l()); };

/** Must run inside a tap: iOS only lets a page make sound after the person has touched it. */
function unlockAudio() {
  try {
    const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    if (!audio) audio = new AC();
    if (audio!.state === "suspended") audio!.resume();
    // a silent blip so the context is truly unlocked on iOS
    const o = audio!.createOscillator(), g = audio!.createGain();
    g.gain.value = 0; o.connect(g).connect(audio!.destination); o.start(); o.stop(audio!.currentTime + 0.01);
  } catch { /* no sound on this device */ }
}

function chime() {
  if (!audio) return;
  const t0 = audio.currentTime;
  [0, 0.35, 0.7, 1.4, 1.75, 2.1].forEach((dt, i) => {
    const o = audio!.createOscillator(), g = audio!.createGain();
    o.type = "sine"; o.frequency.value = i % 3 === 2 ? 1175 : 880;
    g.gain.setValueAtTime(0.0001, t0 + dt);
    g.gain.exponentialRampToValueAtTime(0.35, t0 + dt + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.3);
    o.connect(g).connect(audio!.destination); o.start(t0 + dt); o.stop(t0 + dt + 0.32);
  });
  navigator.vibrate?.([200, 100, 200]);
}

function run() {
  if (tick) return;
  tick = setInterval(() => {
    let any = false, changed = false;
    timers.forEach((t) => {
      if (t.endAt === null) return;
      any = true;
      const left = Math.max(0, Math.round((t.endAt - Date.now()) / 1000));
      if (left !== t.left) { t.left = left; changed = true; }
      if (left === 0) { t.endAt = null; t.done = true; changed = true; chime(); }
    });
    if (changed) emit();
    if (!any && tick) { clearInterval(tick); tick = null; }
  }, 250);
}

export function ensure(step: number, label: string, total: number) {
  if (!timers.has(step)) timers.set(step, { step, label, total, left: total, endAt: null, done: false });
  return timers.get(step)!;
}
export function start(step: number) {
  unlockAudio();
  const t = timers.get(step); if (!t || t.left === 0) return;
  t.endAt = Date.now() + t.left * 1000; t.done = false; emit(); run();
}
export function pause(step: number) {
  const t = timers.get(step); if (!t || t.endAt === null) return;
  t.left = Math.max(0, Math.round((t.endAt - Date.now()) / 1000)); t.endAt = null; emit();
}
export function reset(step: number) {
  const t = timers.get(step); if (!t) return;
  t.endAt = null; t.left = t.total; t.done = false; emit();
}
/** Clear the "time's up" banner but keep the timer showing Done. */
export function acknowledge(step: number) {
  const t = timers.get(step); if (!t) return;
  t.done = false; t.left = 0; emit();
}

export function useTimers() {
  const [, force] = React.useState(0);
  React.useEffect(() => { const l = () => force(version); listeners.add(l); return () => { listeners.delete(l); }; }, []);
  return [...timers.values()];
}

export const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
