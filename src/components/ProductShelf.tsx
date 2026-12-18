import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { catalogProducts, money, type ProductId } from "@/lib/catalog";

const pieces = catalogProducts.flatMap(product => {
  const featured = product.colors.find(colour => colour.id === product.defaultColour);
  const second = product.colors.find(colour => colour !== featured);
  return (product.id === "hoodie" ? [featured] : [featured, second])
    .filter(colour => colour !== undefined).map(colour => ({ product, colour }));
});

export default function ProductShelf({ onSelect }: { onSelect: (product: ProductId, colour: string) => void }) {
  return (
    <section className="product-shelf" id="shelf" aria-labelledby="shelf-title">
      <header>
        <h2 id="shelf-title">On the PK shelf</h2>
        <a href="#shop">Browse all <ArrowUpRight size={15} /></a>
      </header>
      <ul className="shelf-items">
        {pieces.map(({ product, colour }) => (
          <li key={product.id + "/" + colour.id}>
            <a href="#product" onClick={() => onSelect(product.id, colour.id)}>
              <div className="shelf-photo" data-kind={product.id}>
                <Image src={product.photos.front} alt="" fill unoptimized sizes="(max-width: 760px) 42vw, 220px" style={{ filter: colour.filter }} />
              </div>
              <span className="shelf-label"><strong>{product.name}</strong><span>{colour.name} · {money(product.price)}</span></span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
