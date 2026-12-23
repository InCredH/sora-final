
export interface ProductVariant {
  id: string; // must be unique within the product
  name: string;
  colorName: string;
  colorHex: string;
  /** Main (front) image for this colour — used in the cart and swatches. */
  image: string;

  // ---- Optional per-variant overrides. Anything left out falls back to the product's value. ----
  /** Gallery images shown when this colour is selected. */
  images?: string[];
  /** Units in stock for this colour. */
  stockQuantity?: number;
  /** Set false to mark just this colour sold out. Defaults to stockQuantity > 0. */
  inStock?: boolean;
  sku?: string;
  frame?: string;
  lens?: string;
  shortDescription?: string;
  description?: string;
  reelCaption?: string;
}

// --------------------------------------------------
// PRICING
// Entry ₹1,299 · Core ₹1,499 · Hero ₹1,799
// A product can set its own price outside these steps (AKATSUKI ₹2,199, YORU ₹1,699);
// the tier then only decides whether it counts towards the bundle.
// Bundle: any 2 Entry/Core frames for ₹2,499 (Hero is excluded).
// --------------------------------------------------

export type PriceTier = "Entry" | "Core" | "Hero";

export const TIER_PRICES: Record<PriceTier, number> = {
  Entry: 1299,
  Core: 1499,
  Hero: 1799
};

// Each bundle size and its price. The cart picks the mix that saves the customer the most.
// To bring back a 3-frame offer, add: { size: 3, price: 3499, label: "3 for ₹3,499" }
export const BUNDLE_TIERS: readonly { size: number; price: number; label: string }[] = [
  { size: 2, price: 2499, label: "2 for ₹2,499" }
];

export const BUNDLE_OFFER = {
  size: 2,
  price: 2499,
  label: "Any 2 for ₹2,499"
} as const;

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  pronunciation: string;
  japaneseMeaning: string;
  tagline: string;
  slug: string;
  sku: string;

  tier: PriceTier;
  price: number;

  // Only filled in where the product description states it.
  shape?: string;
  frame?: string;
  lens?: string;
  /** Shows a "Polarized" tag on the product card and product page. */
  polarized?: boolean;
  /** Shows a "New" tag on the product card and product page. Remove when it's no longer new. */
  isNew?: boolean;

  images: string[];
  variants: ProductVariant[];

  shortDescription: string;
  description: string;
  reelCaption: string;

  inStock: boolean;
  // Edit this per product to reflect real inventory.
  stockQuantity: number;

  // Shown in the product page Details box. Leave weightGrams out until the frame is weighed.
  unisex?: boolean;
  weightGrams?: number;

  isFeatured?: boolean;
  isEditorialHero?: boolean;
  /** Set true to take the frame off the shop, search, home page and "you may also like".
   *  Its data stays, so old links and Seen in SORA posts still open it. */
  hidden?: boolean;
}

// Shareable link for a product page, e.g. "#product/hoshi/gold-black".
const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const productHash = (product: Product, variant?: ProductVariant): string => {
  const v = variant && product.variants.length > 1 ? `/${slugify(variant.colorName)}` : '';
  return `#product/${product.slug}${v}`;
};

/** Finds the product (and colour) a "#product/..." link points to. */
export const findProductFromHash = (path: string): { product: Product; variantId?: string } | null => {
  const [, slug, colour] = path.split('/');
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) return null;
  const variant = colour ? product.variants.find((v) => slugify(v.colorName) === colour) : undefined;
  return { product, variantId: variant?.id };
};

export const isBundleEligible = (product: Product): boolean => product.tier !== "Hero";

// At or below this many units left, the UI shows a "Hurry! Only X left" message instead of "In Stock".
export const LOW_STOCK_THRESHOLD = 2;

export const isLowStock = (product: Product): boolean =>
  product.inStock && product.stockQuantity > 0 && product.stockQuantity <= LOW_STOCK_THRESHOLD;

/**
 * The product as it looks with a given colour selected: the variant's own images, stock,
 * description etc. override the product's, and anything the variant doesn't set falls back.
 */
export const withVariant = (product: Product, variant?: ProductVariant): Product => {
  const v = variant ?? product.variants[0];
  if (!v) return product;
  const stockQuantity = v.stockQuantity ?? product.stockQuantity;
  const inStock =
    v.inStock ?? (v.stockQuantity !== undefined ? v.stockQuantity > 0 : product.inStock);
  return {
    ...product,
    images: v.images && v.images.length > 0 ? v.images : v.image && !product.images.includes(v.image) ? [v.image, ...product.images] : product.images,
    stockQuantity,
    inStock,
    sku: v.sku ?? product.sku,
    frame: v.frame ?? product.frame,
    lens: v.lens ?? product.lens,
    shortDescription: v.shortDescription ?? product.shortDescription,
    description: v.description ?? product.description,
    reelCaption: v.reelCaption ?? product.reelCaption
  };
};

/** True if at least one colour of the product can be bought. */
export const isProductInStock = (product: Product): boolean =>
  product.variants.length > 0
    ? product.variants.some((v) => withVariant(product, v).inStock)
    : product.inStock;

export const PRODUCTS: Product[] = [

  // --------------------------------------------------
  // HERO — HOSHI (星) · THE STAR
  // --------------------------------------------------

  {
    id: "prod_hoshi",
    name: "HOSHI",
    subtitle: "The Star",
    pronunciation: "HOH-shee",
    japaneseMeaning: "星",
    tagline: "Catch the light.",

    slug: "hoshi",
    sku: "SORA-HS-001",

    tier: "Hero",
    price: TIER_PRICES.Hero,

    shape: "Geometric",
    frame: "Fine gold-toned metal",
    lens: "Warm brown",

    images: [
      "/images-web/hoshi/hoshi-front.jpg",
      "/images-web/hoshi/hoshi-side.jpg",
      "/images-web/hoshi/hoshi-cross.jpg",
      // "/images/hoshi/frame-front.png",
      "/images-web/hoshi/hoshi-model-2.jpg",
      "/images-web/hoshi/hoshi-model-3.jpg"
    ],
    variants: [
      {
        id: "v_hoshi_goldBrown",
        name: "Gold Frame & Brown Lens",
        colorName: "Gold & Brown",
        colorHex: "#C8A96B",
        image: "/images-web/hoshi/hoshi-front.jpg",
        stockQuantity: 2
        // Uses the product's images, description and lens above.
      },
      {
        id: "v_hoshi_goldBlack",
        name: "Gold Frame & Black Lens",
        colorName: "Gold & Black",
        colorHex: "#000000",
        image: "/images-web/hoshi/hoshi-black-front.jpg",
        // Add more angles here as you shoot them (side, cross, model…).
        images: [
          "/images-web/hoshi/hoshi-black-front.jpg",
          "/images-web/hoshi/hoshi-black-side.jpg",
          "/images-web/hoshi/hoshi-black-cross.jpg",
          "/images-web/hoshi/hoshi-black-model-1.jpg",

        ],
        stockQuantity: 4,
        sku: "SORA-HS-001-BLK",
        lens: "Black",
        shortDescription:
          "A gold geometric frame with deep black lenses. The same sharp star shape, turned up to midnight. Bold in contrast, calm in tone.",
        description:
          "Inspired by the sharp, steady light of a star, Hoshi brings a touch of gold to everyday dressing, this time set against deep black lenses.\n\nIt works from bright city afternoons to beach days and late golden-hour evenings.\n\nThe same sleek geometric frame with clean angles and fine gold-toned metal, paired with black lenses for a sharper, more graphic contrast. Polished, a little dramatic, and quietly luxurious.\n\nGold on black. A star against the night sky.",
        reelCaption:
          "Hoshi (星) in black. Gold frame. Black lens. A star against the night. ✦"
      }
    ],

    shortDescription:
      "A gold geometric frame with warm brown lenses, for the kind of shine that never needs to be loud. Sharp in shape, soft in glow.",

    description:
      "Inspired by the sharp, steady light of a star, Hoshi brings a touch of gold to everyday dressing.\n\nIt works from sunlit brunches to poolside afternoons, and from city streets to holiday evenings.\n\nA sleek geometric frame with clean angles, fine gold-toned metal and warm brown lenses come together in a silhouette that's polished, a little unexpected, and quietly luxurious. Precise in shape, soft in tone, Hoshi is made for the days you want to look put together and the moments you want to be noticed.\n\nSome things shine without trying. Hoshi is one of them.",

    reelCaption:
      "Hoshi (星) means star. Gold frame. Brown lens. Sharp angles, soft glow. ✦",

    inStock: true,
    stockQuantity: 2, // fallback; each colour sets its own count above

    unisex: true,
    weightGrams: 23,

    isFeatured: true,
    isEditorialHero: true
  },

  // --------------------------------------------------
  // CORE — NAGI (凪) · THE CALM
  // --------------------------------------------------

  {
    id: "prod_nagi",
    name: "NAGI",
    subtitle: "The Calm",
    pronunciation: "NAH-gee",
    japaneseMeaning: "凪",
    tagline: "Find your calm.",

    slug: "nagi",
    sku: "SORA-NG-002",

    tier: "Core",
    price: TIER_PRICES.Core,

    shape: "Square",
    frame: "Crystal-clear transparent",
    lens: "Warm amber",

    images: [
      "/images-web/nagi/nagi-front.jpg",
      "/images-web/nagi/nagi-side.jpg",
      "/images-web/nagi/nagi-cross.jpg",
      "/images-web/nagi/nagi-model-1.jpg",
      "/images-web/nagi/nagi-model-2.jpg"


    ],
    variants: [
      {
        id: "v_nagi_amber",
        name: "Clear Frame & Amber Lens",
        colorName: "Clear & Amber",
        colorHex: "#C9A469",
        image: "/images-web/nagi/nagi-front.jpg"
      }
    ],

    shortDescription:
      "A crystal-clear frame with warm amber-tinted lenses, designed for effortless style from day to night. Bold in shape, warm in tone, and timeless in spirit. A little statement, without saying too much.",

    description:
      "Inspired by the peaceful stillness that follows the wind and waves, Nagi captures a sense of effortless calm, quiet confidence and understated style.\n\nMade for sunlit afternoons, casual city days, spontaneous road trips, relaxed evenings and nights that turn into memorable stories. From daytime adventures to late-night outings, Nagi fits right in without ever trying too hard.\n\nA crystal-clear transparent frame paired with warm amber-tinted lenses creates a distinctive yet understated look. Its bold, softly squared silhouette brings character without being overpowering, while the warm tones add a subtle vintage touch. Nagi is designed for those who appreciate simplicity but never compromise on personality.\n\nWhether it's a bright afternoon or a night out, Nagi brings the same effortless energy. Some of the best moments are found in stillness. Nagi is one of them.",

    reelCaption:
      "Nagi (凪) means calm. Crystal-clear frame. Warm amber lenses. Effortless style, quiet confidence. ✦",

    inStock: false,
    stockQuantity: 0,

    unisex: true,
    weightGrams: 44,

    isFeatured: true,
    hidden: true // sold out: off the shop and home page
  },

  // --------------------------------------------------
  // CORE — AOZORA (青空) · THE BLUE SKY
  // --------------------------------------------------

  {
    id: "prod_aozora",
    name: "AOZORA",
    subtitle: "The Blue Sky",
    pronunciation: "ah-oh-ZOH-rah",
    japaneseMeaning: "青空",
    tagline: "Nothing but blue ahead.",

    slug: "aozora",
    sku: "SORA-AZ-003",

    tier: "Core",
    price: TIER_PRICES.Core,

    shape: "Cat-Eye",
    frame: "Sleek silver-toned metal",
    lens: "Cool blue tint",

    images: [
      "/images-web/aozora/aozora-front.jpg",
      "/images-web/aozora/aozora-side.jpg",
      "/images-web/aozora/aozora-cross.jpg",
      // "/images-web/aozora/aozora-model-2.jpg",
      "/images-web/aozora/aozora-model-1.jpg",
      "/images-web/aozora/aozora-model-3.jpg"



    ],
    variants: [
      {
        id: "v_aozora_blue",
        name: "Silver Frame & Blue Lens",
        colorName: "Silver & Blue",
        colorHex: "#7299C4",
        image: "/images-web/aozora/aozora-front.jpg"
      }
    ],

    shortDescription:
      "A silver cat-eye with cool blue lenses, made for days that feel light and endless. Delicate in detail, edgy and bold in attitude.",

    description:
      "Inspired by the endless blue of a clear sky, Aozora brings a fresh, effortless energy to everyday dressing.\n\nIt works from sunny afternoon strolls to weekend getaways, and from coffee runs to long drives under open skies.\n\nA sleek silver-toned metal frame, softly sculpted cat-eye edges and cool blue-tinted lenses come together in a silhouette that's elegant, playful and quietly striking. Delicate in its construction, expressive in its shape, Aozora is made for the days you want to feel a little different without trying too hard.\n\nSome days just call for blue skies. Aozora is one of them.",

    reelCaption:
      "Aozora (青空) means blue sky. Silver frame. Blue lenses. A little piece of endless summer. ✦",

    inStock: true,
    stockQuantity: 4,

    unisex: true,
    weightGrams: 23,

    isFeatured: true
  },

  // --------------------------------------------------
  // CORE — ARASHI (嵐) · THE STORM
  // --------------------------------------------------

  {
    id: "prod_arashi",
    name: "ARASHI",
    subtitle: "The Storm",
    pronunciation: "ah-RAH-shee",
    japaneseMeaning: "嵐",
    tagline: "Own the storm.",

    slug: "arashi",
    sku: "SORA-AR-004",

    tier: "Core",
    price: TIER_PRICES.Core,

    shape: "Square",
    frame: "Deep sage-green acetate-style",
    lens: "Matching green tint",

    images: [
      "/images-web/arashi/arashi-front.jpg",
      "/images-web/arashi/arashi-side.jpg",
      "/images-web/arashi/arashi-cross.jpg",
      "/images-web/arashi/arashi-model-1.jpg",
      "/images-web/arashi/arashi-model-2.jpg"


    ],
    variants: [
      {
        id: "v_arashi_sage",
        name: "Sage-Green Frame & Green Lens",
        colorName: "Sage Green",
        colorHex: "#6B7055",
        image: "/images-web/arashi/arashi-front.jpg"
      }
    ],

    shortDescription:
      "A deep sage-green frame with matching tinted lenses, made for a little attitude and a lot of character. Bold in colour, effortless in spirit.",

    description:
      "Inspired by the untamed energy of a storm, Arashi brings a bold, grounded attitude to everyday dressing.\n\nIt works from casual city days to spontaneous road trips, and from slow mornings to nights that turn into stories.\n\nA deep sage-green acetate-style frame with matching green-tinted lenses comes together in a silhouette that's confident, distinctive and effortlessly cool. Rich in colour, strong in character, Arashi is made for the days you want to stand out and the moments you don't feel like following the crowd.\n\nNot every storm needs to be loud. Arashi is one of them.",

    reelCaption:
      "Arashi (嵐) means storm. Sage-green frame. Matching green lenses. Calm colour, storm-like attitude. ✦",

    inStock: true,
    stockQuantity: 3,

    unisex: true,
    weightGrams: 44,

    isFeatured: true
  },

  // --------------------------------------------------
  // ENTRY — YUHI (夕日) · THE SUNSET
  // --------------------------------------------------

  {
    id: "prod_yuhi",
    name: "YUHI",
    subtitle: "The Sunset",
    pronunciation: "YOO-hee",
    japaneseMeaning: "夕日",
    tagline: "A little warmth, wherever you go.",

    slug: "yuhi",
    sku: "SORA-YH-005",

    tier: "Entry",
    price: TIER_PRICES.Entry,

    shape: "Rectangular",
    frame: "Rich tortoiseshell",
    lens: "Warm brown",

    images: [
      "/images-web/yuhi/yuhi-front.jpg",
      "/images-web/yuhi/yuhi-side.jpg",
      "/images-web/yuhi/yuhi-cross.jpg",
      // "/images-web/yuhi/yuhi-model-1.jpg",
      "/images-web/yuhi/yuhi-model-2.jpg",
      "/images-web/yuhi/yuhi-model-3.jpg"

    ],
    variants: [
      {
        id: "v_yuhi_tortoise",
        name: "Tortoiseshell Frame & Brown Lens",
        colorName: "Tortoiseshell",
        colorHex: "#7A4A26",
        image: "/images-web/yuhi/yuhi-front.jpg"
      }
    ],

    shortDescription:
      "A softly structured rectangular frame in rich tortoiseshell, paired with warm brown lenses. Timeless, effortless and made to glow in its own way.",

    description:
      "Inspired by the warmth of the setting sun, Yuhi captures the beauty of golden hours and the effortless charm of timeless style.\n\nWith its softly structured rectangular silhouette, rich tortoiseshell finish and warm brown lenses, Yuhi brings together vintage character and modern simplicity.\n\nBold in its proportions yet easy to wear, it's the kind of frame that makes an impression without trying too hard. From slow afternoon drives to evenings out, Yuhi adds a little warmth to every look.\n\nSome moments don't need to be loud to be unforgettable. Yuhi is one of them.",

    reelCaption:
      "Yuhi (夕日) means sunset. Tortoiseshell tones. Warm brown lenses. A timeless kind of glow. ✦",

    inStock: true,
    stockQuantity: 2,

    unisex: true,
    weightGrams: 23,

    isFeatured: true
  },

  // --------------------------------------------------
  // NEW ARRIVALS
  // --------------------------------------------------

  // --------------------------------------------------
  // HERO — AKATSUKI (暁) · THE DAWN
  // --------------------------------------------------

  {
    id: "prod_akatsuki",
    name: "AKATSUKI",
    subtitle: "The Dawn",
    pronunciation: "ah-KAHT-skee",
    japaneseMeaning: "暁",
    tagline: "First to the light.",

    slug: "akatsuki",
    isNew: true,
    sku: "SORA-AK-006",

    tier: "Hero",
    price: 2199,

    shape: "Shield Aviator",
    frame: "Smoky dark acetate-style with gold accents",
    lens: "Polarized brown gradient",
    polarized: true,

    images: [
      "/images-web/akatsuki/akatsuki-front.jpg",
      "/images-web/akatsuki/akatsuki-side.jpg",
      "/images-web/akatsuki/akatsuki-cross.jpg",
      "/images-web/akatsuki/akatsuki-model-1.jpg",
      "/images-web/akatsuki/akatsuki-model-2.jpg",
      "/images-web/akatsuki/akatsuki-model-3.jpg"
    ],
    variants: [
      {
        id: "v_akatsuki_smokeBrown",
        name: "Smoke Frame & Brown Gradient Lens",
        colorName: "Smoke & Brown",
        colorHex: "#3A3533",
        image: "/images-web/akatsuki/akatsuki-front.jpg"
      }
    ],

    shortDescription:
      "A bold shield aviator in a smoky dark frame with polarized brown-gradient lenses and a touch of gold at the temples. Sweeping in shape, clear in vision.",

    description:
      "Inspired by the first light of daybreak, Akatsuki brings a bold, forward-looking energy to everyday dressing.\n\nIt works from early-morning drives to long beach days, and from city glare to open roads under a wide sky.\n\nOne sweeping shield lens under a flat, confident brow line, in a smoky dark frame finished with slim gold accents at the temples. The polarized lenses fade from deep brown to soft light, like the sky just before sunrise, and cut the glare off water, glass and tarmac. Striking in shape, sharp in clarity, Akatsuki is made for the days that start early and the moments you want to see clearly.\n\nSome mornings are worth waking up for. Akatsuki is one of them.",

    reelCaption:
      "Akatsuki (暁) means dawn. Shield aviator. Brown gradient, polarized. First light, no glare. ✦",

    inStock: true,
    stockQuantity: 4,

    unisex: true,

    isFeatured: true
  },

  // --------------------------------------------------
  // HERO — TSUKI (月) · THE MOON
  // --------------------------------------------------

  {
    id: "prod_tsuki",
    name: "TSUKI",
    subtitle: "The Moon",
    pronunciation: "TSOO-kee",
    japaneseMeaning: "月",
    tagline: "Cool, calm, quietly sharp.",

    slug: "tsuki",
    isNew: true,
    sku: "SORA-TK-007",

    tier: "Hero",
    price: TIER_PRICES.Hero,

    shape: "Hexagonal",
    frame: "Brushed silver-toned metal",
    lens: "Smoke grey",

    images: [
      "/images-web/tsuki/tsuki-silver-front.jpg",
      "/images-web/tsuki/tsuki-silver-side.jpg",
      "/images-web/tsuki/tsuki-silver-cross.jpg",
      "/images-web/tsuki/tsuki-silver-model-1.jpg",
      "/images-web/tsuki/tsuki-silver-model-2.jpg"
    ],
    variants: [
      {
        id: "v_tsuki_silver",
        name: "Silver Frame & Grey Lens",
        colorName: "Silver",
        colorHex: "#BDBDBA",
        image: "/images-web/tsuki/tsuki-silver-front.jpg",
        stockQuantity: 3,
        sku: "SORA-TK-007-SLV"
        // Default colour. Uses the product's images and description below.
      },
      {
        id: "v_tsuki_matteBlack",
        name: "Matte Black Frame & Grey Lens",
        colorName: "Matte Black",
        colorHex: "#1F1F1F",
        image: "/images-web/tsuki/tsuki-black-front.jpg",
        images: [
          "/images-web/tsuki/tsuki-black-front.jpg",
          "/images-web/tsuki/tsuki-black-side.jpg",
          "/images-web/tsuki/tsuki-black-cross.jpg",
          "/images-web/tsuki/tsuki-black-model-1.jpg",
          "/images-web/tsuki/tsuki-black-model-2.jpg"
        ],
        stockQuantity: 3,
        frame: "Matte black metal",
        shortDescription:
          "A hexagonal frame in matte black metal with smoke-grey lenses, cool and precise like moonlight. Clean in line, calm in presence.",
        description:
          "Inspired by the quiet glow of the moon on a dark night, Tsuki brings a cool, composed edge to everyday dressing.\n\nIt works from bright city afternoons to rooftop evenings, and from weekday commutes to weekend escapes.\n\nFine matte black metal shaped into clean hexagonal lines, with smoke-grey lenses, ridged detailing at the bridge and temples, and adjustable nose pads for an easy fit. Precise in its angles, calm in its presence, Tsuki is made for the days you want to look sharp without saying a word.\n\nThe moon never competes with the sun. Tsuki doesn't need to either.",
        reelCaption:
          "Tsuki (月) in matte black. Hexagonal metal frame. Smoke-grey lenses. Cool, calm, quietly sharp. ✦"
      }
    ],

    shortDescription:
      "A hexagonal frame in brushed silver metal with smoke-grey lenses, cool and precise like moonlight. Clean in line, calm in presence.",

    description:
      "Inspired by the quiet, silver glow of the moon, Tsuki brings a cool, composed edge to everyday dressing.\n\nIt works from bright city afternoons to rooftop evenings, and from weekday commutes to weekend escapes.\n\nFine brushed silver metal shaped into clean hexagonal lines, with smoke-grey lenses, ridged detailing at the bridge and temples, and adjustable nose pads for an easy fit. Precise in its angles, calm in its presence, Tsuki is made for the days you want to look sharp without saying a word.\n\nThe moon never competes with the sun. Tsuki doesn't need to either.",

    reelCaption:
      "Tsuki (月) means moon. Hexagonal metal frame in silver. Smoke-grey lenses. Moonlight, made to wear. ✦",

    inStock: true,
    stockQuantity: 3, // fallback; each colour sets its own count below

    unisex: true,

    isFeatured: true
  },

  // --------------------------------------------------
  // CORE — YORU (夜) · THE NIGHT
  // --------------------------------------------------

  {
    id: "prod_yoru",
    name: "YORU",
    subtitle: "The Night",
    pronunciation: "YOH-roo",
    japaneseMeaning: "夜",
    tagline: "Keep it low-key.",

    slug: "yoru",
    isNew: true,
    sku: "SORA-YR-008",

    tier: "Core",
    price: 1699,

    shape: "Rectangular",
    frame: "Glossy black acetate-style",
    lens: "Polarized smoke grey",
    polarized: true,

    images: [
      "/images-web/yoru/yoru-front.jpg",
      "/images-web/yoru/yoru-side.jpg",
      "/images-web/yoru/yoru-cross.jpg",
      "/images-web/yoru/yoru-model-1.jpg"
    ],
    variants: [
      {
        id: "v_yoru_black",
        name: "Black Frame & Grey Lens",
        colorName: "Black",
        colorHex: "#111111",
        image: "/images-web/yoru/yoru-front.jpg"
      }
    ],

    shortDescription:
      "Slim rectangular lenses in a bold, glossy black frame, with polarized smoke-grey lenses. Low-key in colour, sharp in attitude.",

    description:
      "Inspired by the cool, quiet mood of the night, Yoru brings an understated, effortless edge to everyday dressing.\n\nIt works from sun-bright commutes to long drives, and from late lunches to golden-hour walks that run into the evening.\n\nNarrow rectangular lenses set in a thick, high-shine black frame with wide temples, so the look stays slim while the frame does the talking. The polarized smoke-grey lenses cut the glare off roads, water and glass. Dark in tone, sharp in attitude, Yoru is made for the days you'd rather keep things low-key and still be the one people notice.\n\nSome of the best stories start after dark. Yoru is one of them.",

    reelCaption:
      "Yoru (夜) means night. Slim rectangle. Glossy black. Polarized smoke-grey lenses. Low-key, sharp edge. ✦",

    inStock: true,
    stockQuantity: 3,

    unisex: true,

    isFeatured: true
  },

  // --------------------------------------------------
  // ENTRY — KUMO (雲) · THE CLOUD
  // --------------------------------------------------

  {
    id: "prod_kumo",
    name: "KUMO",
    subtitle: "The Cloud",
    pronunciation: "KOO-moh",
    japaneseMeaning: "雲",
    tagline: "Go where the day takes you.",

    slug: "kumo",
    isNew: true,
    sku: "SORA-KM-009",

    tier: "Entry",
    price: TIER_PRICES.Entry,

    shape: "Aviator",
    frame: "Translucent smoke-grey plastic",
    lens: "Plum-to-rose gradient",

    images: [
      "/images-web/kumo/kumo-front.jpg",
      "/images-web/kumo/kumo-side.jpg",
      "/images-web/kumo/kumo-cross.jpg",
      "/images-web/kumo/kumo-model-1.jpg",
      "/images-web/kumo/kumo-model-2.jpg"
    ],
    variants: [
      {
        id: "v_kumo_smoke",
        name: "Smoke Grey Frame & Plum Gradient Lens",
        colorName: "Smoke Grey",
        colorHex: "#8C8986",
        image: "/images-web/kumo/kumo-front.jpg"
      }
    ],

    shortDescription:
      "A double-bridge aviator in translucent smoke-grey with soft plum-to-rose gradient lenses. Relaxed in shape, carefree in spirit, and made for every day.",

    description:
      "Inspired by clouds drifting across an open sky, Kumo brings a relaxed, carefree feel to everyday dressing.\n\nIt works from campus mornings to weekend markets, and from beach days to spontaneous road trips.\n\nThe timeless double-bridge aviator, reworked in a translucent smoke-grey frame with etched chevron detailing along the temples. Gradient lenses fade from deep plum to soft rose, like a cloudy sky catching the evening light. Familiar in shape, laid-back in spirit, Kumo is made for the days you want to throw something on and simply go.\n\nSome days are best left unplanned. Kumo is one of them.",

    reelCaption:
      "Kumo (雲) means cloud. Smoke-grey aviator. Plum-to-rose gradient lenses. Easy, everyday, carefree. ✦",

    inStock: true,
    stockQuantity: 4,

    unisex: true,

    isFeatured: true
  }

];

/** The frames shown to shoppers: everything except products marked `hidden`. */
export const LISTED_PRODUCTS: Product[] = PRODUCTS.filter((p) => !p.hidden);

// --------------------------------------------------
// PRODUCT INFORMATION SECTIONS
// Only details stated in the product descriptions are shown.
// --------------------------------------------------

export const PRODUCT_INFO_SECTIONS = [
  "Details"
] as const;

// --------------------------------------------------
// REVIEWS
// Empty until genuine customer reviews are available.
// --------------------------------------------------

export interface Review {
  id: string;
  rating: number;
  title: string;
  comment: string;
  author: string;
  city: string;
  product: string;
}

export const REVIEWS: Review[] = [];

// --------------------------------------------------
// BRAND VALUES / STORE POLICIES
// --------------------------------------------------

export const BRAND_VALUES = [
  {
    number: "01",
    title: "UV400 PROTECTED",
    description:
      "Every SORA pair comes with UV400 protection."
  },
  {
    number: "02",
    title: "FREE SHIPPING",
    description:
      "Enjoy free shipping on every order, with no minimum purchase."
  },
  {
    number: "03",
    title: "NO EXCHANGES OR RETURNS",
    description:
      "All purchases are final. Please review your selection carefully before ordering."
  }
];

// --------------------------------------------------
// STORE-WIDE SETTINGS
// --------------------------------------------------

export const STORE_SETTINGS = {
  freeDelivery: true,
  deliveryCharge: 0,
  uvProtection: "UV400 Protected",
  returnsAccepted: false,
  exchangesAccepted: false,
  showStockQuantity: false,
  showOutOfStockStatus: true,
  showVariants: false,
  showProductBadges: false
};
