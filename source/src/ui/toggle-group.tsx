import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const itemVariants = cva(
  "inline-flex h-9 min-w-9 flex-1 items-center justify-center rounded-[4px] px-3 font-sans text-sm font-semibold text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      tone: {
        default: "data-[state=on]:bg-primary data-[state=on]:text-primary-foreground",
        brand: "data-[state=on]:bg-brand data-[state=on]:text-brand-foreground",
      },
    },
    defaultVariants: { tone: "default" },
  }
);

export const ToggleGroup = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <ToggleGroupPrimitive.Root
    ref={ref}
    className={cn("inline-flex items-center gap-0.5 rounded-md border border-input bg-card p-0.5", className)}
    {...props}
  />
));
ToggleGroup.displayName = "ToggleGroup";

export interface ToggleGroupItemProps
  extends React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item>,
    VariantProps<typeof itemVariants> {}

export const ToggleGroupItem = React.forwardRef<React.ElementRef<typeof ToggleGroupPrimitive.Item>, ToggleGroupItemProps>(
  ({ className, tone, ...props }, ref) => (
    <ToggleGroupPrimitive.Item ref={ref} className={cn(itemVariants({ tone }), className)} {...props} />
  )
);
ToggleGroupItem.displayName = "ToggleGroupItem";
