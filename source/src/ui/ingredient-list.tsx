import * as React from "react";
import { cn } from "./utils";

export interface Ingredient {
  name: string;
  qty: string;
  note?: string;
  /** Marks the one row to notice first, usually the masala. */
  highlight?: boolean;
  /** A small reference photo shown beside the name. */
  img?: string;
}

export interface IngredientListProps extends React.HTMLAttributes<HTMLUListElement> {
  items: Ingredient[];
}

/** Ingredients scaled to the cook's choice: name and note on the left, amount on the right. */
export const IngredientList = React.forwardRef<HTMLUListElement, IngredientListProps>(({ items, className, ...props }, ref) => (
  <ul ref={ref} className={cn("divide-y divide-border rounded-lg border border-border bg-card font-sans", className)} {...props}>
    {items.map((it) => (
      <li key={it.name} className={cn("flex items-center justify-between gap-4 px-4 py-3", it.highlight && "bg-secondary text-secondary-foreground")}>
        {it.img !== undefined ? (
          it.img ? <img src={it.img} alt="" loading="lazy" className="-my-1 size-12 shrink-0 rounded-md bg-secondary object-cover" />
                 : <span aria-hidden className="-my-1 size-12 shrink-0 rounded-md bg-secondary" />
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold leading-5">{it.name}</p>
          {it.note ? <p className={cn("text-[13px] leading-5", "text-muted-foreground")}>{it.note}</p> : null}
        </div>
        <p className={cn("shrink-0 text-[15px] font-semibold tabular-nums", it.highlight && "text-brand-ink")}>{it.qty}</p>
      </li>
    ))}
  </ul>
));
IngredientList.displayName = "IngredientList";
