/* =====================================================================
   Recipe: Shan Special Bombay Biryani
   Big pack: 2 sachets × 60 g. The recipe on the back is for ONE sachet,
   and the side panel gives 12 servings per box → 6 people per sachet.
   ===================================================================== */

export type Spice = "normal" | "mild";
export interface Settings { serves: number; spice: Spice; urdu?: boolean }
export const MAX_SERVES = 12; // a box is two sachets, 6 each

/** A stock photo hotlinked from Unsplash (free licence; credit shown with it). */
export interface Photo { src: string; by: string; page: string }
const un = (id: string, by: string, slug: string): Photo => ({
  src: `https://images.unsplash.com/${id}?auto=format&fit=crop&q=70`,
  by, page: `https://unsplash.com/photos/${slug}`,
});
/** Reference photos for each ingredient, keyed by its name in RECIPE.ingredients. */
export const INGREDIENT_PHOTOS: Record<string, Photo> = {
  "Meat on bones": un("photo-1759493321741-883fbf9f433c", "Satmar Meats", "raw-chicken-pieces-with-vegetables-on-a-wooden-board-1pj56A6OQgA"),
  "Basmati rice": un("photo-1586201375761-83865001e31c", "Pierre Bamin", "raw-white-rice-grains-background--LdilhDx3sk"),
  "Onions": un("photo-1742845794669-3ff1b66b8483", "Benjamin Jauregui", "finely-chopped-red-onions-ready-for-cooking-fo1Pa_mqbfo"),
  "Tomatoes": un("photo-1760445529215-6fedada394cd", "Ahmet Koç", "hands-chopping-fresh-tomatoes-on-a-wooden-cutting-board-Hqz7Kna0IaM"),
  "Potatoes": un("photo-1518977676601-b53f82aba655", "Lars Blankers", "brown-potato-lot-B0s3Xndk6tw"),
  "Plain yogurt": un("photo-1571212515416-fef01fc43637", "micheile henderson", "a-bowl-of-yogurt-with-a-spoon-in-it-NFHeBysjCTI"),
  "Cooking oil": un("photo-1768689033119-c3ac1e437d20", "Xavier von Erlach", "golden-oil-pouring-from-a-metal-spout-into-a-container-dDWVq_XEhus"),
  "Garlic paste": un("photo-1625229466998-42ee9c597290", "Towfiqu barbhuiya", "garlic-on-brown-wooden-bowl-BQqNSRPWcRA"),
  "Extra salt": un("photo-1558394299-f2e6198506a6", "Josh Massey", "white-and-black-granules-in-bwols-eX210KFTYRM"),
  "Ginger paste": un("photo-1630623093145-f606591c2546", "NoonBrew", "a-ginger-root-and-a-piece-of-ginger-on-a-white-surface-ziCb4_EKmak"),
};
/** One photo at the top of each step, in order. */
export const STEP_PHOTOS: Photo[] = [
  un("photo-1601226809600-3f43ad5356cf", "Carlos Fernández", "person-holding-black-frying-pan-with-cooked-food-UjIkvPvfsFY"),
  un("photo-1603496987351-f84a3ba5ec85", "Dr Muhammad Amer", "brown-and-green-food-on-gray-tray-hEMOwugpjJk"),
  un("photo-1777726041709-7e2875bfa0e0", "Shoeib Abolhassani", "close-up-of-fluffy-white-basmati-rice-grains-WRYcMUQWyRc"),
  un("photo-1563379091339-03b21ab4a4f8", "Omkar Jadhav", "two-plates-of-food-on-a-black-table-o5XB6XwTb1I"),
];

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
  /** A still of this step done, from Sweety's Home Cooking (used with her permission). */
  photo: string;
  timer?: number;
  timerLabel?: string;
}

export function steps(f: number): Step[] {
  return [
    {
      title: "Onions, then tomatoes",
      ur: "پیاز سنہری کریں، پھر ٹماٹر ڈال کر بھونیں",
      body: "Heat the **oil** and fry the **onions until golden**. Add the **tomatoes** and keep frying **until the oil separates**.",
      look: "Deep golden onions, and oil shining at the edges of the pan.",
      tip: "",
      ref: "refs/step1.jpg",
      clip: [2, 5],
      photo: "refs/sweety/step1.jpg",
    },
    {
      title: "Meat and masala",
      ur: "گوشت اور مصالحہ ڈال کر گلنے تک پکائیں",
      body: `Add the **meat, garlic, ginger, yogurt, potatoes** and **your masala**. Stir-fry for **10 minutes**. Add water (chicken **${cups(2 * f)}**, beef or lamb **${cups(4 * f)}**), cover and cook **on low until the meat is tender**. Then turn the heat up and stir **until the oil separates**.`,
      look: "Meat soft when pressed, a thick masala, oil sitting on top.",
      tip: "",
      ref: "refs/step2.jpg",
      clip: [5, 13.5],
      photo: "refs/sweety/step2.jpg",
      timer: 600,
      timerLabel: "Stir-fry · 10 min",
    },
    {
      title: "Boil the rice",
      ur: "چاول نمک والے پانی میں تین چوتھائی ابالیں",
      body: `In a separate pot, boil **${Math.max(1, Math.round(3 * f * 2) / 2)} L of water** with **${Math.max(1, Math.round(9 * f))} tsp salt**. Add the **soaked rice** and boil **until three-quarters cooked**. **Drain well.**`,
      look: "Pinch a grain: soft outside, a small hard white centre.",
      tip: "",
      ref: "refs/step3.jpg",
      clip: [14, 17],
      photo: "refs/sweety/step3.jpg",
    },
    {
      title: "Layer and dum",
      ur: "تہہ لگا کر ہلکی آنچ پر دم دیں",
      body: "Spread **half the rice** in the pot, pour **the meat** over it, then top with **the rest of the rice**. Cover and cook **on low for 5 to 10 minutes**. **Mix gently** before serving.",
      look: "Steam rising, every grain soft and separate.",
      tip: "",
      ref: "refs/step4.jpg",
      clip: [20, 26.5],
      photo: "refs/sweety/step4.jpg",
      timer: 600,
      timerLabel: "Dum · 10 min",
    },
  ];
}

export const share = (s: Settings) => s.serves / RECIPE.sachetServes;

/* [value, numerator, denominator, Urdu]. Fractions are drawn from plain digits (see Frac),
   never the ⅙-style characters, which most fonts lack and phones fill in from other fonts. */
const NICE: [number, number, number, string][] = [
  [1 / 12, 1, 12, "ساشے کا بارہواں حصہ"], [1 / 6, 1, 6, "ساشے کا چھٹا حصہ"], [1 / 4, 1, 4, "چوتھائی ساشے"],
  [1 / 3, 1, 3, "ایک تہائی ساشے"], [1 / 2, 1, 2, "آدھا ساشے"], [2 / 3, 2, 3, "دو تہائی ساشے"],
  [3 / 4, 3, 4, "تین چوتھائی ساشے"], [1, 1, 1, "پورا ساشے"],
];

/** How much masala: up to two sachets (a whole box). `whole` full sachets plus num/den of the next. */
export function masala(s: Settings) {
  let f = share(s);
  if (s.spice === "mild") f /= 2;
  f = Math.min(2, f);
  let whole = Math.floor(f + 1e-9);
  let rem = f - whole;
  let nice = NICE.reduce((b, n) => (Math.abs(n[0] - rem) < Math.abs(b[0] - rem) ? n : b));
  if (rem < 1 / 24) { nice = [0, 0, 1, ""]; }          // a whole number of sachets
  if (nice[0] === 1) { whole += 1; nice = [0, 0, 1, ""]; }
  const { num, den } = { num: nice[1], den: nice[2] };
  const fracText = den === 1 ? "" : `${num}/${den}`;
  const fraction = whole && fracText ? `${whole} + ${fracText}` : whole ? String(whole) : fracText;
  const urWhole = whole === 1 ? "پورا ساشے" : whole === 2 ? "دو پورے ساشے" : "";
  const urdu = whole && nice[3] ? `${urWhole} اور ${nice[3]}` : whole ? urWhole : nice[3];
  return {
    value: f,                 // sachets, 0 to 2
    whole, num, den,          // e.g. 1 + 1/3
    rem: den === 1 ? 0 : num / den, // share of the sachet being cut
    sachets: whole + (den === 1 ? 0 : 1),
    fraction, urdu,
    grams: Math.max(5, Math.round((RECIPE.sachetGrams * f) / 5) * 5),
  };
}

export function cups(x: number) {
  const whole = Math.floor(x + 1e-9), rest = x - whole;
  const fr = ([[0, ""], [1 / 4, "1/4"], [1 / 3, "1/3"], [1 / 2, "1/2"], [2 / 3, "2/3"], [3 / 4, "3/4"], [1, ""]] as [number, string][])
    .reduce((b, n) => (Math.abs(n[0] - rest) < Math.abs(b[0] - rest) ? n : b));
  const w = whole + (fr[0] === 1 ? 1 : 0);
  return `${[w ? String(w) : "", fr[1]].filter(Boolean).join(" ") || "a little"} cup${x > 1.01 ? "s" : ""}`;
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

/* Product photos, loaded from each brand's own website (credited in the footer) */
const IMG: Record<string, Record<string, string>> = {
  shan: {"Biryani": "https://www.shanfoods.com/wp-content/uploads/2016/10/biryani-6.png", "Sindhi Biryani": "https://www.shanfoods.com/wp-content/uploads/2021/04/sindhi-biryani.png", "Pilau Biryani": "https://www.shanfoods.com/wp-content/uploads/2016/11/Pilau-Biryani-4.png", "Qorma": "https://www.shanfoods.com/wp-content/uploads/2016/10/korma-1.png", "Nihari": "https://www.shanfoods.com/wp-content/uploads/2016/10/nihari-3.png", "Karahi": "https://www.shanfoods.com/wp-content/uploads/2016/11/karahi-2.png", "Achar Gosht": "https://www.shanfoods.com/wp-content/uploads/2016/10/achar-gosht-2.png", "Murghi Masala": "https://www.shanfoods.com/wp-content/uploads/2016/10/chicken-masala-3.png", "Paya": "https://www.shanfoods.com/wp-content/uploads/2016/10/paya-masala-1.png", "Haleem": "https://www.shanfoods.com/wp-content/uploads/2016/11/haleem-3.png", "Chicken Tikka": "https://www.shanfoods.com/wp-content/uploads/2016/10/Chicken-Tikka-2.png", "Tandoori Masala": "https://www.shanfoods.com/wp-content/uploads/2016/10/tandoori-masala-1.png", "Tikka Seekh Kabab": "https://www.shanfoods.com/wp-content/uploads/2016/10/tikka-seekh-kabab-1.png", "Fried Fish": "https://www.shanfoods.com/wp-content/uploads/2016/11/fried-fish-2.png", "Shami Kabab": "https://www.shanfoods.com/wp-content/uploads/2016/10/shami-kabab-2.png"},
  national: {"Karachi Khaas Quorma": "https://www.nfoods.com/app/uploads/2025/11/NFL-QOURMA-KK-SP.png", "Karachi Khaas Karahi": "https://www.nfoods.com/app/uploads/2025/11/NFL-Karahi-KK-SP.png", "Karachi Khaas Nihari": "https://www.nfoods.com/app/uploads/2025/11/NFL-NIHARI-KK-SP.png", "Karachi Khaas Bombay Biryani": "https://www.nfoods.com/app/uploads/2025/11/NFL-B-BIRYANI-KK-SP.png", "Karachi Khaas Achar Gosht": "https://www.nfoods.com/app/uploads/2025/11/NFL-Achar-Gosht-KK-SP.png", "Sindhi Biryani": "https://www.nfoods.com/app/uploads/2021/06/Sindhi-Biryani-scaled.webp", "Pulao": "https://www.nfoods.com/app/uploads/2021/06/PULAO-scaled.webp", "Biryani": "https://www.nfoods.com/app/uploads/2022/04/biryani-new-pack-scaled.jpg", "Pulao Biryani": "https://www.nfoods.com/app/uploads/2025/03/Pulao-Biryani.webp", "White Biryani": "https://www.nfoods.com/app/uploads/2026/08/White-Biryani-SP-3D.webp", "Kabuli Pulao": "https://www.nfoods.com/app/uploads/2026/08/Kabuli-Pulao-SP-3D.webp", "Fish Biryani": "https://www.nfoods.com/app/uploads/2026/08/Fish-Biryani-SP-3D.webp", "Chicken Jalfrezi": "https://www.nfoods.com/app/uploads/2025/03/Chicken-jalfrezi.webp", "Qeema": "https://www.nfoods.com/app/uploads/2025/03/Qeema.webp", "White Karahi": "https://www.nfoods.com/app/uploads/2025/03/White-Karahi.webp", "Kaleji": "https://www.nfoods.com/app/uploads/2025/04/Kaleji.webp", "Makhni Handi": "https://www.nfoods.com/app/uploads/2026/08/Chicken-Haandi-SP-3D.webp", "Balochi Tikka": "https://www.nfoods.com/app/uploads/2026/08/Balochi-tikka-SP-3D.webp", "Tawa Chicken": "https://www.nfoods.com/app/uploads/2026/08/Tawa-Chicken-SP-3D.webp", "Paya": "https://www.nfoods.com/app/uploads/2021/06/PAYA-scaled.webp", "Curry Powder": "https://www.nfoods.com/app/uploads/2021/06/Curry-Powder-Recipe-Mix.webp", "Murghi": "https://www.nfoods.com/app/uploads/2021/06/MURGHI.webp", "Kofta": "https://www.nfoods.com/app/uploads/2021/06/KOFTA-scaled.webp", "White Quorma": "https://www.nfoods.com/app/uploads/2026/08/White-Quorma-SP-3D.webp", "Murgh Cholay": "https://www.nfoods.com/app/uploads/2026/08/Murgh-Cholay-SP-3D.webp", "Tikka Boti": "https://www.nfoods.com/app/uploads/2021/06/Tikka-Boti.webp", "Seekh Kabab": "https://www.nfoods.com/app/uploads/2021/06/Seekh-Kabab-SP-1.webp", "Chicken Tandoori": "https://www.nfoods.com/app/uploads/2021/06/tandoori-3d-2-scaled.webp", "Chicken Tikka": "https://www.nfoods.com/app/uploads/2021/06/CHICKEN-TIKKA-SP-New-IMproved.webp", "Bihari Kabab": "https://www.nfoods.com/app/uploads/2021/06/Bihari-Kaba-3D-3.webp", "Malai Boti": "https://www.nfoods.com/app/uploads/2025/03/Malai-Boti-single-pack-3D.webp", "BBQ Masala": "https://www.nfoods.com/app/uploads/2026/08/BBQ-Masala-SP-3D.webp", "Fish": "https://www.nfoods.com/app/uploads/2021/06/Fish-Recipe-scaled.webp", "Shami Kabab": "https://www.nfoods.com/app/uploads/2021/06/Shami-Kabab-scaled.webp", "Broast": "https://www.nfoods.com/app/uploads/2021/06/Broast-Recipe-Mix-scaled.webp", "Chapli Kabab": "https://www.nfoods.com/app/uploads/2021/06/Chapli-Kabab-Recipe-Mix-scaled.webp", "Fried Chops": "https://www.nfoods.com/app/uploads/2025/03/Fried-Chops.webp", "Lahori Fish": "https://www.nfoods.com/app/uploads/2025/03/Lahori-Fish.webp", "Quick Cook Haleem": "https://www.nfoods.com/app/uploads/2021/06/Quick-Cook-Haleem-scaled.webp", "Haleem": "https://www.nfoods.com/app/uploads/2021/06/Haleem-Recipe-Mix.webp", "Daighi Danedar Haleem": "https://www.nfoods.com/app/uploads/2021/06/Daighi-Haleem-scaled.webp", "Sabzi": "https://www.nfoods.com/app/uploads/2021/06/sabzi-recipe-mix.webp", "Daal": "https://www.nfoods.com/app/uploads/2021/06/DAAL-NEW-DP.webp", "Meat Tenderizer": "https://www.nfoods.com/app/uploads/2021/06/Meat-Tenderizer-3.png"},
};
for (const b of BRANDS) for (const x of b.boxes) if (!x.img && IMG[b.id]?.[x.name]) x.img = IMG[b.id][x.name];

export const TOTAL_BOXES = BRANDS.reduce((n, b) => n + b.boxes.length, 0);
export const WORKING = BRANDS.flatMap((b) => b.boxes.filter((x) => x.status === "works").map((x) => ({ brand: b.name, ...x })));
