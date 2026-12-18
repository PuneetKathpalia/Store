export type ProductId = "hoodie" | "sneaker" | "jeans";

export type ProductColour = {
  id: string;
  name: string;
  hex: string;
  filter: string;
  studio: string;
};

export type Product = {
  id: ProductId;
  category: string;
  name: string;
  price: number;
  description: string;
  details: string;
  sizeLabel: string;
  defaultSize: string;
  defaultColour: string;
  photoLabel: string;
  photos: { front: string; back?: string };
  colors: readonly ProductColour[];
  sizes: readonly string[];
};

export const hoodie = {
  id: "hoodie",
  category: "Hoodies",
  name: "PK Heavyweight Hoodie",
  price: 249900,
  currency: "inr",
  description: "Dense brushed fleece, dropped shoulders, and a roomy fit. Finished with the stitched-look PK chest monogram.",
  details: "Relaxed fit with dropped shoulders, ribbed cuffs and hem, and a kangaroo pocket. Wash cold and hang dry.",
  sizeLabel: "Size",
  defaultSize: "M",
  defaultColour: "stone",
  photoLabel: "Front view",
  photos: {
    front: "/rail/hoodie-pk-front.webp",
    back: "/rail/hoodie-back.webp",
    side: "/rail/hoodie-side.webp",
  },
  colors: [
    { id: "ink", name: "Washed Ink", hex: "#414349", filter: "saturate(.35) brightness(.45)", studio: "#d7d7d4" },
    { id: "stone", name: "Heather Grey", hex: "#a9a7a4", filter: "none", studio: "#e6e1dc" },
    { id: "moss", name: "Deep Moss", hex: "#686d49", filter: "sepia(.85) hue-rotate(26deg) saturate(1.3) brightness(.66)", studio: "#c5c9b6" },
    { id: "clay", name: "Red Clay", hex: "#a35645", filter: "sepia(.85) saturate(2.35) hue-rotate(327deg) brightness(.73)", studio: "#e1c9bd" },
    { id: "indigo", name: "Midnight Indigo", hex: "#424e6d", filter: "sepia(1) saturate(2) hue-rotate(173deg) brightness(.57)", studio: "#c4ccd9" },
  ],
  sizes: ["XS", "S", "M", "L", "XL", "XXL"],
} as const;

export const products: Record<ProductId, Product> = {
  hoodie,
  sneaker: {
    id: "sneaker",
    category: "Shoes",
    name: "Court Low",
    price: 349900,
    description: "A clean low-top with a tonal sole, rounded toe and a plain, unbranded upper. An easy pair for denim and relaxed layers.",
    details: "Low-top lace-up with a padded collar and a textured outsole. Sizes are UK. Wipe clean with a damp cloth.",
    sizeLabel: "UK size",
    defaultSize: "8",
    defaultColour: "chalk",
    photoLabel: "Side profile",
    photos: { front: "/products/court-low.webp" },
    colors: [
      { id: "chalk", name: "Chalk", hex: "#e5ded0", filter: "none", studio: "#d6d1c6" },
      { id: "sand", name: "Sandstone", hex: "#b7a080", filter: "sepia(.52) saturate(.93) brightness(.79)", studio: "#d5c2a6" },
      { id: "ink", name: "Carbon", hex: "#383a3b", filter: "grayscale(1) brightness(.43)", studio: "#b7bdc1" },
    ],
    sizes: ["6", "7", "8", "9", "10", "11"],
  },
  jeans: {
    id: "jeans",
    category: "Jeans",
    name: "PK Straight Denim",
    price: 279900,
    description: "Straight-leg, five-pocket denim with a clean hem and a softly washed finish.",
    details: "Straight through the thigh and hem. Sizes refer to waist in inches. Wash inside out in cold water with similar colours.",
    sizeLabel: "Waist (in)",
    defaultSize: "32",
    defaultColour: "graphite",
    photoLabel: "Front view",
    photos: { front: "/products/straight-denim.webp" },
    colors: [
      { id: "graphite", name: "Graphite", hex: "#3c3c3f", filter: "none", studio: "#cbc7c3" },
      { id: "indigo", name: "Deep Indigo", hex: "#384b66", filter: "sepia(.8) hue-rotate(165deg) saturate(2) brightness(1.25)", studio: "#bac4d0" },
      { id: "ash", name: "Washed Ash", hex: "#828386", filter: "grayscale(1) contrast(.7) brightness(1.3)", studio: "#d2d0cb" },
    ],
    sizes: ["28", "30", "32", "34", "36", "38"],
  },
};

export const catalogProducts = Object.values(products);

export type HoodieSize = (typeof hoodie.sizes)[number];
type MeasurementRange = readonly [minimum: number, maximum: number];

// Reference chart in inches. Update with measured product data before launch.
export const sizeMeasurements: Partial<Record<HoodieSize, readonly [MeasurementRange, MeasurementRange, MeasurementRange, number]>> = {
  XS: [[32, 34], [26, 28], [34, 36], 26],
  S: [[34, 36], [28, 30], [36, 38], 27],
  M: [[38, 40], [32, 34], [40, 42], 28],
  L: [[42, 44], [36, 38], [44, 46], 29],
  XL: [[46, 48], [40, 42], [48, 50], 30],
};

export type CartItem = { productId: ProductId; color: string; size: string; quantity: number };

export function parseCartItem(value: unknown): CartItem | null {
  if (!value || typeof value !== "object") return null;
  const { productId = "hoodie", color, size, quantity } = value as Partial<CartItem>;
  const product = catalogProducts.find(option => option.id === productId);
  if (!product || typeof color !== "string" || typeof size !== "string" ||
    !product.colors.some(option => option.id === color) || !product.sizes.includes(size) ||
    typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) return null;
  return { productId: product.id, color, size, quantity };
}

export function variantKey(item: Pick<CartItem, "productId" | "color" | "size">) {
  return `${item.productId}/${item.color}/${item.size}`;
}

export function money(cents: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: hoodie.currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}
