import * as React from "react";
import { cn } from "./utils";

export interface SachetGaugeProps extends React.SVGAttributes<SVGSVGElement> {
  /** Share of the sachet to use, 0–1. */
  value: number;
  tone?: "normal" | "mild";
}

/** A sachet drawn in ink with the share to use filled in and a dashed cut line. */
export function SachetGauge({ value, tone = "normal", className, ...props }: SachetGaugeProps) {
  const v = Math.max(0, Math.min(1, value));
  const top = 10, h = 76, y = top + h * (1 - v);
  return (
    <svg viewBox="0 0 64 96" className={cn("h-24 w-16 shrink-0", className)} aria-hidden {...props}>
      <defs>
        <clipPath id="km-sachet">
          <rect x="6" y={top} width="44" height={h} rx="6" />
        </clipPath>
      </defs>
      <rect x="6" y={top} width="44" height={h} rx="6" className="fill-card" />
      <rect x="6" y={y} width="44" height={top + h - y} clipPath="url(#km-sachet)" className="fill-brand" />
      <rect x="6" y={top} width="44" height={h} rx="6" fill="none" className="stroke-foreground" strokeWidth="2.5" />
      {[14, 22, 30, 38].map((x) => (
        <line key={x} x1={x + 2} y1={top + 3} x2={x + 2} y2={top + 9} className="stroke-foreground" strokeWidth="1.5" strokeLinecap="round" />
      ))}
      <line x1="0" y1={y} x2="58" y2={y} className="stroke-foreground" strokeWidth="2" strokeDasharray="4 3" />
    </svg>
  );
}

export interface MeasureProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The share as people read it, drawn with <Frac> from plain digits. */
  fraction: React.ReactNode;
  /** The same share as a number, 0–1, for the gauge. */
  value: number;
  grams: number;
  serves: number;
  tone?: "normal" | "mild";
  /** The share in Urdu, e.g. "ایک تہائی ساشے". */
  urdu?: string;
  /** "sachet" or "sachets". */
  unit?: string;
  /** Shown under the answer, across the card: e.g. the real box. */
  footer?: React.ReactNode;
}

/** "Bas itna." The one answer the app exists to give: how much of the sachet to use. */
export const Measure = React.forwardRef<HTMLDivElement, MeasureProps>(
  ({ fraction, value, grams, serves, tone = "normal", urdu, unit = "sachet", footer, className, ...props }, ref) => (
    <div ref={ref} className={cn("overflow-hidden rounded-lg border border-border bg-card text-card-foreground", className)} {...props}>
    <div className="flex items-center gap-5 px-5 py-4">
      <SachetGauge value={value} tone={tone} />
      <div className="min-w-0">
        <p className="font-sans text-[11px] font-bold uppercase tracking-[0.12em] text-brand-ink">Bas itna</p>
        <p className="font-display text-[44px] font-extrabold leading-[1.05] tracking-[-0.02em] tabular-nums">
          {fraction} <span className="text-[22px] font-bold tracking-normal">{unit}</span>
        </p>
        <p className="font-sans text-sm text-muted-foreground">
          About {grams} g · for {serves} {serves === 1 ? "person" : "people"}
          {tone === "mild" ? " · mild" : ""}
        </p>
        {urdu ? (
          <p dir="rtl" lang="ur" className="mt-1 text-right font-urdu text-lg leading-9">
            {urdu}
          </p>
        ) : null}
      </div>
    </div>
    {footer ? <div className="border-t border-border">{footer}</div> : null}
    </div>
  )
);
Measure.displayName = "Measure";
