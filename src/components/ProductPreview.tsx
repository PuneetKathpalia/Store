import Image from "next/image";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import type { Product, ProductColour } from "@/lib/catalog";

export default function ProductPreview({ product, color }: { product: Product; color: ProductColour }) {
  const [side, setSide] = useState<"front" | "back">("front");
  const turn = () => setSide(value => value === "front" ? "back" : "front");
  const label = side === "back" ? "Back view" : product.photoLabel;
  const photo = (
    <span className="garment-turn" key={color.id + side} style={{ filter: color.filter }}>
      <Image src={product.photos[side] ?? product.photos.front} alt={`${product.name} in ${color.name}, ${label.toLowerCase()}`} fill unoptimized sizes="(max-width: 760px) 90vw, 620px" />
    </span>
  );

  return (
    <div className="preview" data-product={product.id}>
      <span className="preview-label">{label.toUpperCase()}</span>
      {product.photos.back ? <>
        <button className="garment" type="button" aria-label={side === "front" ? "Show back of hoodie" : "Show front of hoodie"} onClick={turn}>{photo}</button>
        <button className="replay" type="button" onClick={turn}><RotateCcw size={15} /> {side === "front" ? "View back" : "View front"}</button>
      </> : <div className="garment studio-preview">{photo}</div>}
    </div>
  );
}
