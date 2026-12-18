import type { ProductId } from "./catalog";

export type CustomPart = { id: string; label: string; original: string };
export type PartColours = Record<string, string>;

export const customParts: Record<ProductId, readonly CustomPart[]> = {
  hoodie: [
    { id: "fabric", label: "Fabric", original: "#A9A9AA" },
    { id: "logo", label: "PK thread", original: "#303236" },
  ],
  sneaker: [
    { id: "upper", label: "Upper", original: "#DED6C6" },
    { id: "laces", label: "Laces", original: "#DED5C1" },
    { id: "sole", label: "Sole", original: "#CEC4B0" },
  ],
  jeans: [
    { id: "denim", label: "Denim", original: "#49484A" },
    { id: "hardware", label: "Button", original: "#90867B" },
  ],
};
