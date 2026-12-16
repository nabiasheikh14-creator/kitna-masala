import * as React from "react";
import { cn } from "./utils";

/** A fraction set from ordinary digits in the current font: small numerator, slash, small
    denominator. Every fraction has the same rhythm, whatever font the phone falls back to. */
export function Frac({ num, den, className }: { num: number; den: number; className?: string }) {
  if (den === 1) return <span className={cn("tabular-nums", className)}>{num}</span>;
  return (
    <span className={cn("km-frac", className)} aria-label={`${num} ${den === 2 ? "half" : `over ${den}`}`}>
      <span className="km-frac-n" aria-hidden>{num}</span>
      <span className="km-frac-s" aria-hidden>/</span>
      <span className="km-frac-d" aria-hidden>{den}</span>
    </span>
  );
}
