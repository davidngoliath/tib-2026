import type { Product, ProductImage } from "./types";

// Sample catalog, used until Shopify is configured. Mirrors
// shopify/brave-tee-products.csv: one product, color × size variants.
const image = (file: string, altText: string, width: number, height: number): ProductImage => ({
  url: `/images/bravewear/${file}`,
  altText,
  width,
  height,
});

const IMAGES = {
  Black: [
    image("black-1.jpg", "Brave Tee in Black, worn, front view", 1066, 1600),
    image("black-2.jpg", "Brave Tee in Black, front", 1066, 1600),
    image("black-3.jpg", "Brave Tee in Black, close-up of the print", 1600, 1066),
    image("black-4.jpg", "Brave Tee in Black on a clothing rack", 1600, 1066),
  ],
  Tan: [
    image("tan-1.jpg", "Brave Tee in Tan, worn, front view", 831, 831),
    image("tan-rack.jpg", "Brave Tee in Tan on a clothing rack", 1200, 1200),
  ],
};

export const sampleProducts: Product[] = [
  {
    id: "sample-brave-tee",
    handle: "brave-tee",
    title: "Brave Tee",
    descriptionHtml: "",
    productType: "Tees",
    images: [...IMAGES.Black, ...IMAGES.Tan],
    variants: (["Black", "Tan"] as const).flatMap((color) =>
      ["S", "M", "L", "XL", "XXL"].map((size) => ({
        id: `sample-brave-tee-${color}-${size}`.toLowerCase(),
        color,
        size,
        price: { amount: "28.00", currencyCode: "USD" },
        available: true,
        image: IMAGES[color][0],
      })),
    ),
  },
];
