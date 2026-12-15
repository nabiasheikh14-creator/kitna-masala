/* =====================================================================
   Recipe: Shan Special Bombay Biryani
   Big pack: 2 sachets × 60 g. The recipe on the back is for ONE sachet,
   and the side panel gives 12 servings per box → 6 people per sachet.
   ===================================================================== */

export type Spice = "normal" | "mild";
export interface Settings { serves: number; spice: Spice }

export const RECIPE = {
  id: "shan-special-bombay-biryani",
  brand: "Shan",
  name: "Special Bombay Biryani",
  urdu: "اسپیشل بمبئی بریانی",
  sachetServes: 6,
  sachetGrams: 60,
  boxAspect: 6.3 / 4.4, // box front: 6.3 in tall, 4.4 in wide
  videoId: "Im_DavKuvps",
  videoUrl: "https://www.youtube.com/shorts/Im_DavKuvps",
  videoLabel: "Watch this box being cooked",
  videoCredit: "Sweety's Home Cooking on YouTube",
  ingredients: [
    { name: "Meat on bones", qty: 1000, unit: "g", note: "Small pieces" },
    { name: "Basmati rice", qty: 750, unit: "g", note: "Washed and soaked" },
    { name: "Onions", qty: 300, unit: "g", note: "Finely sliced" },
    { name: "Tomatoes", qty: 300, unit: "g", note: "Diced" },
    { name: "Potatoes", qty: 250, unit: "g", note: "Peeled and quartered" },
    { name: "Plain yogurt", qty: 200, unit: "g", note: "Whipped" },
    { name: "Cooking oil", qty: 175, unit: "ml" },
    { name: "Garlic paste", qty: 6, unit: "tsp" },
    { name: "Ginger paste", qty: 6, unit: "tsp" },
  ],
};

export interface Step {
  title: string;
  ur: string;
  body: string;
  look: string;
  /** Ammi's own words. Leave "" until she gives them; empty tips don't show. */
  tip: string;
  /** Ammi's photo of this exact stage, for Compare with Ammi. */
  ref: string;
  /** The seconds of the video that show this stage, looped in Compare. */
  clip: [number, number];
  timer?: number;
  timerLabel?: string;
}

export function steps(f: number): Step[] {
  return [
    {
      title: "Onions, then tomatoes",
      ur: "پیاز سنہری کریں، پھر ٹماٹر ڈال کر بھونیں",
      body: "Heat the oil and fry the onions until golden. Add the tomatoes and keep frying until the oil separates.",
      look: "Deep golden onions, and oil shining at the edges of the pan.",
      tip: "",
      ref: "refs/step1.jpg",
      clip: [2, 5],
    },
    {
      title: "Meat and masala",
      ur: "گوشت اور مصالحہ ڈال کر گلنے تک پکائیں",
      body: `Add the meat, garlic, ginger, yogurt, potatoes and your masala. Stir-fry for 10 minutes. Add water (chicken ${cups(2 * f)}, beef or lamb ${cups(4 * f)}), cover and cook on low until the meat is tender. Then turn the heat up and stir until the oil separates.`,
      look: "Meat soft when pressed, a thick masala, oil sitting on top.",
      tip: "",
      ref: "refs/step2.jpg",
      clip: [5, 13.5],
      timer: 600,
      timerLabel: "Stir-fry · 10 min",
    },
    {
      title: "Boil the rice",
      ur: "چاول نمک والے پانی میں تین چوتھائی ابالیں",
      body: `In a separate pot, boil ${Math.max(1, Math.round(3 * f * 2) / 2)} L of water with ${Math.max(1, Math.round(9 * f))} tsp salt. Add the soaked rice and boil until ¾ cooked. Drain well.`,
      look: "Pinch a grain: soft outside, a small hard white centre.",
      tip: "",
      ref: "refs/step3.jpg",
      clip: [14, 17],
    },
    {
      title: "Layer and dum",
      ur: "تہہ لگا کر ہلکی آنچ پر دم دیں",
      body: "Spread half the rice in the pot, pour the meat over it, then top with the rest of the rice. Cover and cook on low for 5 to 10 minutes. Mix gently before serving.",
      look: "Steam rising, every grain soft and separate.",
      tip: "",
      ref: "refs/step4.jpg",
      clip: [20, 26.5],
      timer: 600,
      timerLabel: "Dum · 10 min",
    },
  ];
}

export const share = (s: Settings) => s.serves / RECIPE.sachetServes;

const NICE: [number, string, string][] = [
  [1 / 12, "1/12", "ساشے کا بارہواں حصہ"], [1 / 6, "⅙", "ساشے کا چھٹا حصہ"], [1 / 4, "¼", "چوتھائی ساشے"],
  [1 / 3, "⅓", "ایک تہائی ساشے"], [1 / 2, "½", "آدھا ساشے"], [2 / 3, "⅔", "دو تہائی ساشے"],
  [3 / 4, "¾", "تین چوتھائی ساشے"], [1, "1", "پورا ساشے"],
];

export function masala(s: Settings) {
  let f = share(s);
  if (s.spice === "mild") f /= 2;
  f = Math.min(1, f);
  const nice = NICE.reduce((b, n) => (Math.abs(n[0] - f) < Math.abs(b[0] - f) ? n : b));
  return { value: f, fraction: nice[1], urdu: nice[2], grams: Math.max(5, Math.round((RECIPE.sachetGrams * f) / 5) * 5) };
}

export function cups(x: number) {
  const whole = Math.floor(x + 1e-9), rest = x - whole;
  const fr = ([[0, ""], [1 / 4, "¼"], [1 / 3, "⅓"], [1 / 2, "½"], [2 / 3, "⅔"], [3 / 4, "¾"], [1, ""]] as [number, string][])
    .reduce((b, n) => (Math.abs(n[0] - rest) < Math.abs(b[0] - rest) ? n : b));
  const w = whole + (fr[0] === 1 ? 1 : 0);
  return `${(w ? String(w) : "") + fr[1] || "a little"} cup${x > 1.01 ? "s" : ""}`;
}

export function qty(i: { qty: number; unit: string }, s: Settings) {
  const v = i.qty * share(s);
  if (i.unit === "g" || i.unit === "ml") return `${Math.round(v / 10) * 10 || 10} ${i.unit}`;
  return `${Math.max(1, Math.round(v))} ${i.unit}`;
}

/* =====================================================================
   The box library. "works" = the app recognises this box today.
   ===================================================================== */
export type Status = "works" | "next";
export interface Box { name: string; urdu?: string; range?: string; status: Status; /** product photo from the brand, credited in the footer */ img?: string }
export interface Brand { id: string; name: string; urdu: string; source: string; complete: boolean; boxes: Box[] }

const next = (name: string, range?: string, urdu?: string): Box => ({ name, range, urdu, status: "next" });

export const BRANDS: Brand[] = [
  {
    id: "shan",
    name: "Shan",
    urdu: "شان",
    source: "The range printed on the side of the Shan Special Bombay Biryani box. Shan's full catalogue is larger.",
    complete: false,
    boxes: [
      { name: "Special Bombay Biryani", urdu: "اسپیشل بمبئی بریانی", range: "Rice", status: "works" },
      next("Biryani", "Rice", "بریانی"),
      next("Sindhi Biryani", "Rice", "سندھی بریانی"),
      next("Pilau Biryani", "Rice", "پلاؤ بریانی"),
      next("Qorma", "Curry", "قورمہ"),
      next("Nihari", "Curry", "نہاری"),
      next("Karahi", "Curry", "کڑاہی"),
      next("Achar Gosht", "Curry", "اچار گوشت"),
      next("Murghi Masala", "Curry", "مرغی مصالحہ"),
      next("Paya", "Curry", "پایا"),
      next("Haleem", "Haleem", "حلیم"),
      next("Chicken Tikka", "BBQ", "چکن تکہ"),
      next("Tandoori Masala", "BBQ", "تندوری مصالحہ"),
      next("Tikka Seekh Kabab", "BBQ", "تکہ سیخ کباب"),
      next("Fried Fish", "Fried", "فرائی مچھلی"),
      next("Shami Kabab", "Fried", "شامی کباب"),
    ],
  },
  {
    id: "national",
    name: "National",
    urdu: "نیشنل",
    source: "National Foods' recipe mixes page (nfoods.com), December 2026.",
    complete: true,
    boxes: [
      ...["Quorma", "Karahi", "Nihari", "Bombay Biryani", "Achar Gosht"].map((n) => next(`Karachi Khaas ${n}`, "Karachi Khaas")),
      ...["Sindhi Biryani", "Pulao", "Biryani", "Pulao Biryani", "White Biryani", "Kabuli Pulao", "Fish Biryani"].map((n) => next(n, "Rice")),
      ...["Chicken Jalfrezi", "Qeema", "White Karahi", "Kaleji", "Makhni Handi", "Balochi Tikka", "Tawa Chicken"].map((n) => next(n, "Bhunna")),
      ...["Paya", "Curry Powder", "Murghi", "Kofta", "White Quorma", "Murgh Cholay"].map((n) => next(n, "Salan")),
      ...["Tikka Boti", "Seekh Kabab", "Chicken Tandoori", "Chicken Tikka", "Bihari Kabab", "Malai Boti", "BBQ Masala"].map((n) => next(n, "BBQ")),
      ...["Fish", "Shami Kabab", "Broast", "Chapli Kabab", "Fried Chops", "Lahori Fish"].map((n) => next(n, "Fried")),
      ...["Quick Cook Haleem", "Haleem", "Daighi Danedar Haleem"].map((n) => next(n, "Haleem")),
      ...["Sabzi", "Daal"].map((n) => next(n, "Rozana")),
      next("Meat Tenderizer", "Other"),
    ],
  },
  {
    id: "mehran",
    name: "Mehran",
    urdu: "مہران",
    source: "Boxes seen at grocery retailers. A partial list.",
    complete: false,
    boxes: ["Biryani Masala", "Tandoori Masala", "Fish Masala", "Qorma Masala", "Haleem Masala", "Qeema Masala", "Chicken Mutton Masala", "Seven Spices"].map((n) => next(n)),
  },
];

/* Urdu names for the boxes that don't carry one above */
const UR: Record<string, string> = {
  Quorma: "قورمہ", Karahi: "کڑاہی", Nihari: "نہاری", "Bombay Biryani": "بمبئی بریانی", "Achar Gosht": "اچار گوشت",
  "Sindhi Biryani": "سندھی بریانی", Pulao: "پلاؤ", Biryani: "بریانی", "Pulao Biryani": "پلاؤ بریانی", "White Biryani": "وائٹ بریانی",
  "Kabuli Pulao": "کابلی پلاؤ", "Fish Biryani": "فش بریانی", "Chicken Jalfrezi": "چکن جلفریزی", Qeema: "قیمہ", "White Karahi": "وائٹ کڑاہی",
  Kaleji: "کلیجی", "Makhni Handi": "مکھنی ہانڈی", "Balochi Tikka": "بلوچی تکہ", "Tawa Chicken": "توا چکن", Paya: "پائے",
  "Curry Powder": "کری پاؤڈر", Murghi: "مرغی", Kofta: "کوفتہ", "White Quorma": "وائٹ قورمہ", "Murgh Cholay": "مرغ چھولے",
  "Tikka Boti": "تکہ بوٹی", "Seekh Kabab": "سیخ کباب", "Chicken Tandoori": "چکن تندوری", "Chicken Tikka": "چکن تکہ",
  "Bihari Kabab": "بہاری کباب", "Malai Boti": "ملائی بوٹی", "BBQ Masala": "باربی کیو مصالحہ", Fish: "مچھلی", "Shami Kabab": "شامی کباب",
  Broast: "بروسٹ", "Chapli Kabab": "چپلی کباب", "Fried Chops": "فرائیڈ چانپ", "Lahori Fish": "لاہوری مچھلی",
  "Quick Cook Haleem": "کوئیک حلیم", Haleem: "حلیم", "Daighi Danedar Haleem": "دیگی دانے دار حلیم", Sabzi: "سبزی", Daal: "دال",
  "Meat Tenderizer": "گوشت گلانے کا پاؤڈر", "Biryani Masala": "بریانی مصالحہ", "Tandoori Masala": "تندوری مصالحہ",
  "Fish Masala": "فش مصالحہ", "Qorma Masala": "قورمہ مصالحہ", "Haleem Masala": "حلیم مصالحہ", "Qeema Masala": "قیمہ مصالحہ",
  "Chicken Mutton Masala": "چکن مٹن مصالحہ", "Seven Spices": "سات مصالحے",
};
for (const b of BRANDS) for (const x of b.boxes) {
  if (x.urdu) continue;
  const kk = x.name.replace(/^Karachi Khaas /, "");
  if (UR[kk]) x.urdu = (kk !== x.name ? "کراچی خاص " : "") + UR[kk];
}

export const TOTAL_BOXES = BRANDS.reduce((n, b) => n + b.boxes.length, 0);
export const WORKING = BRANDS.flatMap((b) => b.boxes.filter((x) => x.status === "works").map((x) => ({ brand: b.name, ...x })));
