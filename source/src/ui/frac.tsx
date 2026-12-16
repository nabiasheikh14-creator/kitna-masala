import * as React from "react";
import { cn } from "./utils";

/** A fraction set from ordinary digits in the current font: small numerator, slash, small
    denominator. Every fraction has the same rhythm, whatever font the phone falls back to. */
export function Frac({ num, den, className }: { num: number; den: number; className?: string }) {
  if (den === 1) return <span className={cn("tabular-nums", className)}>{num}</span>;
  return (
    <span className={cn("km-frac", className)}>
      <span className="sr-only">{num === 1 && den === 2 ? "a half" : `${num} ${["", "", "half", "third", "quarter", "fifth", "sixth", "", "", "", "", "", "twelfth"][den] || `over ${den}`}${num > 1 ? "s" : ""}`}</span>
      <span className="km-frac-n" aria-hidden>{num}</span>
      <span className="km-frac-s" aria-hidden>/</span>
      <span className="km-frac-d" aria-hidden>{den}</span>
    </span>
  );
}

/** "1 + 1/3", "2" or "2/3": whole sachets and the part of the next, in one rhythm. */
export function Amount({ whole, num, den, className }: { whole: number; num: number; den: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline", className)}>
      {whole ? <span className="tabular-nums">{whole}</span> : null}
      {whole && den > 1 ? <span className="mx-[.12em] text-[.55em] font-semibold" aria-hidden>+</span> : null}
      {den > 1 ? <Frac num={num} den={den} /> : null}
    </span>
  );
}
