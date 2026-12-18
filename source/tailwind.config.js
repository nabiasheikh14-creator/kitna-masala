const v = (n) => `var(--${n})`;
const names = ["background","foreground","card","card-foreground","popover","popover-foreground","primary","primary-foreground",
  "secondary","secondary-foreground","muted","muted-foreground","accent","accent-foreground","destructive","destructive-foreground",
  "destructive-ink","border","input","ring","overlay","brand","brand-foreground","brand-ink"];
// Colours with an alpha modifier (bg-foreground/35) need the hex, so those few are listed as rgb
const rgb = { foreground: "46 21 18", background: "249 246 238", card: "249 246 238", primary: "46 21 18", "primary-foreground": "249 246 238", border: "221 214 207" };
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: Object.fromEntries(names.map((n) => [n, rgb[n] ? (n === "background" || n === "card" ? `rgb(var(--${n}-rgb, ${rgb[n]}) / <alpha-value>)` : `rgb(${rgb[n]} / <alpha-value>)`) : v(n)])),
      borderRadius: { sm: v("radius-sm"), md: v("radius-md"), lg: v("radius-lg"), xl: v("radius-xl") },
      fontFamily: { display: v("font-display"), sans: v("font-sans"), urdu: v("font-urdu") },
    },
  },
  plugins: [],
};
