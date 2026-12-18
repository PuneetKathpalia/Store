"use client";

import { ArrowDown, ArrowRight, ArrowUpRight, MapPin, Package, Ruler, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { type CartItem, type ProductId, catalogProducts, hoodie, money, products, variantKey } from "@/lib/catalog";
import { updateBag, useBag } from "@/lib/use-bag";
import ProductPreview from "./ProductPreview";
import CollectionRail from "./CollectionRail";
import ShopCatalog from "./ShopCatalog";
import SizeGuide from "./SizeGuide";
import Ecommerce32 from "./ui/ecommerce32";
import ProductShelf from "./ProductShelf";
import ComingSoon from "./ComingSoon";
import StoreServices from "./StoreServices";
import ColourStudio from "./ColourStudio";

const sameVariant = (a: CartItem, b: CartItem) => variantKey(a) === variantKey(b);

export default function Storefront() {
  const [productId, setProductId] = useState<ProductId>("hoodie");
  const [colourId, setColourId] = useState<string>(hoodie.defaultColour);
  const [size, setSize] = useState<string>(hoodie.defaultSize);
  const { cart, ready } = useBag();
  const [cancelled, setCancelled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setCancelled(new URLSearchParams(location.search).has("cancelled"));
  }, []);

  const product = products[productId];
  const color = product.colors.find(option => option.id === colourId) ?? product.colors[0];
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + products[item.productId].price * item.quantity, 0);

  function selectProduct(id: ProductId, colour: string) {
    if (id !== productId) setSize(products[id].defaultSize);
    setProductId(id);
    setColourId(colour);
  }

  function selectHoodie(index: number) {
    selectProduct("hoodie", hoodie.colors[index].id);
  }

  function addToBag() {
    const variant = { productId, color: color.id, size, quantity: 1 };
    updateBag(items => items.some(item => sameVariant(item, variant))
      ? items.map(item => sameVariant(item, variant) ? { ...item, quantity: Math.min(10, item.quantity + 1) } : item)
      : [...items, variant]);
    dialog.current?.showModal();
  }

  return (
    <>
      <div className="market-bar"><MapPin size={13} /> India shipping <span aria-hidden="true">·</span> Prices in INR</div>
      <header className="header">
        <div className="header-inner">
          <a className="brand" href="/" aria-label="PK home"><span className="brand-icon" aria-hidden="true">PK</span></a>
          <nav className="store-nav" aria-label="Store"><a className="nav-link" href="#brand">Brand</a><a className="nav-link" href="#shop">Shop <ArrowDown size={13} /></a><a className="nav-link" href="#colour-studio">Custom colours</a></nav>
          <button className="bag-button" onClick={() => dialog.current?.showModal()}><ShoppingBag size={17} /> Bag <span>{count}</span></button>
        </div>
      </header>
      <main className="shell">
        {cancelled && <p className="notice" role="status">Checkout was cancelled. Your items are still in your bag. {count > 0 && <Link className="underline" href="/checkout">Review your order</Link>}</p>}
        <CollectionRail onSelect={selectHoodie}>
          <div id="brand">
            <Ecommerce32
              className="brand-section"
              heading="Shop by Brand"
              brands={[{ name: "PK", monogram: "PK", href: "#shop", productCount: catalogProducts.length }]}
              productCountLabel="products"
            />
          </div>
          <ShopCatalog onSelect={selectProduct} />
        </CollectionRail>
        <ProductShelf onSelect={selectProduct} />
        <section className="product" id="product" aria-labelledby="product-title">
          <ProductPreview key={productId} product={product} color={color} />
          <div className="details">
            <div className="eyebrow"><span /> {product.category.toUpperCase()}</div>
            <h2 id="product-title">{product.name}<span>.</span></h2>
            <p className="price">{money(product.price)} <small>{hoodie.currency.toUpperCase()}</small></p>
            <p className="description">{product.description}</p>
            <div className="options">
              <fieldset>
                <legend>Colour <span> / {color.name}</span></legend>
                <div className="swatches">
                  {product.colors.map(option => <button key={option.id} className="swatch" aria-label={option.name} aria-pressed={color.id === option.id} onClick={() => setColourId(option.id)}><span style={{ background: option.hex }} /></button>)}
                </div>
                <a className="size-guide-link" href="#colour-studio">Customise this colour <ArrowUpRight size={13} /></a>
              </fieldset>
              <fieldset id="size-options" tabIndex={-1}>
                <legend>{product.sizeLabel} <span> / {size}</span></legend>
                <div className="sizes">
                  {product.sizes.map(option => <button key={option} aria-pressed={size === option} onClick={() => setSize(option)}>{option}</button>)}
                </div>
                {productId === "hoodie" && <a className="size-guide-link" href="#size-guide"><Ruler size={14} /> Size guide <ArrowUpRight size={13} /></a>}
              </fieldset>
            </div>
            <button className="primary" onClick={addToBag} disabled={!ready}><ShoppingBag size={18} /> Add to bag <ArrowRight size={19} /></button>
            <details className="product-details"><summary><Package size={16} /> Fit & care <ArrowDown size={14} /></summary><p>{product.details}</p></details>
          </div>
        </section>
        <ColourStudio key={productId} initialProduct={productId} />
        <SizeGuide size={productId === "hoodie" ? size : ""} onSelect={option => {
          if (productId !== "hoodie") selectProduct("hoodie", hoodie.defaultColour);
          setSize(option);
        }} />
        <StoreServices />
        <ComingSoon onSelect={selectHoodie} />
        <footer className="footer"><strong>PK</strong><nav aria-label="Footer"><a href="#shipping">Shipping &amp; returns</a><a href="#product">Back to product <ArrowUpRight size={14} /></a></nav></footer>
      </main>
      <dialog ref={dialog} className="cart" aria-labelledby="bag-title">
        <div className="cart-header"><h2 id="bag-title">Your bag ({count})</h2><button aria-label="Close bag" onClick={() => dialog.current?.close()}><X /></button></div>
        {cart.length === 0 ? <p>Your bag is empty.</p> : <>
          <ul>
            {cart.map(item => {
              const itemProduct = products[item.productId];
              return <li key={variantKey(item)}>
              <div><strong>{itemProduct.name}</strong><p>{itemProduct.colors.find(option => option.id === item.color)?.name} / {itemProduct.sizeLabel} {item.size} · Qty {item.quantity}</p>
                <button className="remove" onClick={() => updateBag(items => items.flatMap(entry => !sameVariant(entry, item) ? [entry] : entry.quantity > 1 ? [{ ...entry, quantity: entry.quantity - 1 }] : []))}>Remove one</button>
              </div><strong>{money(itemProduct.price * item.quantity)}</strong>
            </li>; })}
          </ul>
          <p className="subtotal"><strong>Subtotal</strong><strong>{money(subtotal)}</strong></p>
          <Link className="primary" href="/checkout" onClick={() => dialog.current?.close()}><ShoppingBag size={18} /> Review checkout <ArrowRight size={19} /></Link>
        </>}
      </dialog>
    </>
  );
}
