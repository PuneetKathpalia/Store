"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, Check, ChevronDown, SlidersHorizontal } from "lucide-react";
import { catalogProducts, money, type ProductId } from "@/lib/catalog";
import Ecommerce32 from "./ui/ecommerce32";

type SortOrder = "featured" | "name-asc" | "name-desc" | "price-asc" | "price-desc";
type Category = ProductId | "all";

const variants = catalogProducts.flatMap(product => {
  const featured = product.colors.find(colour => colour.id === product.defaultColour);
  const colours = featured ? [featured, ...product.colors.filter(colour => colour !== featured)] : product.colors;
  return colours.map(colour => ({ product, colour, key: product.id + "/" + colour.id }));
});

export default function ShopCatalog({ onSelect }: { onSelect: (product: ProductId, colour: string) => void }) {
  const [category, setCategory] = useState<Category>("all");
  const [colours, setColours] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOrder>("featured");

  const options = variants.filter(({ product }) => category === "all" || category === product.id);
  const visible = options.filter(option => colours.length === 0 || colours.includes(option.key));
  if (sort === "name-asc" || sort === "name-desc") {
    visible.sort((a, b) => a.colour.name.localeCompare(b.colour.name) * (sort === "name-asc" ? 1 : -1));
  }
  if (sort === "price-asc" || sort === "price-desc") {
    visible.sort((a, b) => (a.product.price - b.product.price) * (sort === "price-asc" ? 1 : -1));
  }

  function chooseCategory(next: Category) {
    setCategory(next);
    setColours([]);
  }

  return (
    <section className="shop" id="shop" aria-labelledby="shop-title">
      <header className="category-showcase">
        <div className="shop-intro">
          <p className="eyebrow">SHOP PK</p>
          <h2 id="shop-title">The PK collection</h2>
          <p>Heavyweight layers, low-top shoes and straight-leg denim. Shop by category, then pick your colour and fit.</p>
        </div>
        <div className="category-tiles" aria-label="Shop by category">
          {catalogProducts.map(product => (
            <button key={product.id} type="button" className="category-tile" data-kind={product.id} onClick={() => {
              chooseCategory(product.id);
              document.getElementById("shop-results")?.focus({ preventScroll: true });
              document.getElementById("shop-results")?.scrollIntoView({ block: "start" });
            }}>
              <Image src={product.photos.front} alt="" fill unoptimized sizes="(max-width: 760px) 28vw, 220px" />
              <span>{product.category}<ArrowUpRight size={15} /></span>
            </button>
          ))}
        </div>
      </header>
      <div className="shop-layout" id="shop-results" tabIndex={-1}>
        <aside className="shop-filters" aria-labelledby="filters-title">
          <div className="shop-filter-heading">
            <h3 id="filters-title"><SlidersHorizontal size={16} /> Filters</h3>
            <button type="button" onClick={() => chooseCategory("all")} disabled={colours.length === 0 && category === "all"}>Clear all</button>
          </div>
          <fieldset className="shop-colours">
            <legend>Category</legend>
            <button type="button" aria-pressed={category === "all"} onClick={() => chooseCategory("all")}>All products</button>
            {catalogProducts.map(product => <button key={product.id} type="button" aria-pressed={category === product.id} onClick={() => chooseCategory(product.id)}>{product.category}</button>)}
          </fieldset>
          <fieldset className="shop-colours">
            <legend>Colour</legend>
            {options.map(({ colour, key }) => {
              const selected = colours.includes(key);
              return (
                <button key={key} type="button" aria-pressed={selected} onClick={() => setColours(current => selected ? current.filter(id => id !== key) : [...current, key])}>
                  <span className="shop-colour-dot" style={{ backgroundColor: colour.hex }} aria-hidden="true" />
                  {colour.name}
                  {selected && <Check className="shop-colour-check" size={14} aria-hidden="true" />}
                </button>
              );
            })}
          </fieldset>
        </aside>
        <div className="shop-results">
          <div className="shop-toolbar">
            <p role="status">{visible.length} {visible.length === 1 ? "style" : "styles"}</p>
            <label className="shop-sort">
              <span className="sr-only">Sort styles</span>
              <select value={sort} onChange={event => setSort(event.target.value as SortOrder)}>
                <option value="featured">Featured</option>
                <option value="name-asc">Colour, A–Z</option>
                <option value="name-desc">Colour, Z–A</option>
                <option value="price-asc">Price, low to high</option>
                <option value="price-desc">Price, high to low</option>
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </label>
          </div>
          <Ecommerce32
            className="catalog-grid"
            brands={visible.map(({ product, colour }) => ({
              name: colour.name,
              title: product.name,
              price: money(product.price),
              photo: { src: product.photos.front, back: product.photos.back, filter: colour.filter, background: colour.studio },
              href: "#product",
            }))}
            onSelect={index => onSelect(visible[index].product.id, visible[index].colour.id)}
          />
        </div>
      </div>
    </section>
  );
}

