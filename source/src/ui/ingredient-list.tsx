import * as React from "react";
import { cn } from "./utils";

export interface Ingredient {
  name: string;
  qty: string;
  note?: string;
  /** Marks the one row to notice first, usually the masala. */
  highlight?: boolean;
}

export interface IngredientListProps extends React.HTMLAttributes<HTMLUListElement> {
  items: Ingredient[];
}

/** Ingredients scaled to the cook's choice: name and note on the left, amount on the right. */
export const IngredientList = React.forwardRef<HTMLUListElement, IngredientListProps>(({ items, className, ...props }, ref) => (
  <ul ref={ref} className={cn("divide-y divide-border rounded-lg border border-border bg-card font-sans", className)} {...props}>
    {items.map((it) => (
      <li key={it.name} className={cn("flex items-baseline justify-between gap-4 px-4 py-3", it.highlight && "bg-secondary text-secondary-foreground")}>
        <div className="min-w-0">
          <p className="text-[15px] font-semibold leading-5">{it.name}</p>
          {it.note ? <p className={cn("text-[13px] leading-5", "text-muted-foreground")}>{it.note}</p> : null}
        </div>
        <p className={cn("shrink-0 text-[15px] font-semibold tabular-nums", it.highlight && "text-brand-ink")}>{it.qty}</p>
      </li>
    ))}
  </ul>
));
IngredientList.displayName = "IngredientList";
