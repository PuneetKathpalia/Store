"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Banknote, CreditCard, LockKeyhole, MapPin, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { money, products, variantKey, type CartItem } from "@/lib/catalog";
import { checkoutStorageKey } from "@/lib/bag-storage";
import { getBagSnapshot, updateBag, useBag } from "@/lib/use-bag";

export default function CheckoutReview() {
  const { cart, snapshot, ready } = useBag();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [method, setMethod] = useState<"stripe" | "cod">("stripe");
  const codAttempt = useRef<{ payload: string; id: string } | null>(null);
  const submitting = useRef(false);
  const quantity = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + products[item.productId].price * item.quantity, 0);

  function changeQuantity(item: CartItem, change: number | "remove") {
    if (submitting.current) return;
    setError("");
    updateBag(items => items.flatMap(current => {
      if (variantKey(current) !== variantKey(item)) return [current];
      if (change === "remove") return [];
      const next = Math.min(10, current.quantity + change);
      return next > 0 ? [{ ...current, quantity: next }] : [];
    }));
  }

  async function continueToStripe() {
    if (!cart.length || snapshot === null || submitting.current) return;
    submitting.current = true;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Checkout is temporarily unavailable.");
      try { sessionStorage.setItem(checkoutStorageKey, JSON.stringify({ id: data.id, bag: snapshot })); } catch {}
      location.assign(data.url);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Checkout is temporarily unavailable.");
      submitting.current = false;
      setPending(false);
    }
  }

  async function placeCodOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart.length || snapshot === null || submitting.current) return;
    submitting.current = true;
    setPending(true);
    setError("");
    try {
      const delivery = Object.fromEntries(new FormData(event.currentTarget));
      const details = { items: cart, delivery };
      const payload = JSON.stringify(details);
      if (codAttempt.current?.payload !== payload) codAttempt.current = { payload, id: crypto.randomUUID() };
      const response = await fetch("/api/cod-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, id: codAttempt.current.id }),
      });
      const data = await response.json();
      if (response.status === 409) codAttempt.current = null;
      if (!response.ok) throw new Error(data.error || "Could not save the COD order.");
      if (getBagSnapshot() === snapshot) updateBag(() => []);
      location.assign(data.url);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save the COD order.");
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <div className="checkout-page">
      <header className="checkout-masthead">
        <Link className="brand" href="/" aria-label="PK home"><span className="brand-icon" aria-hidden="true">PK</span></Link>
        <Link className="checkout-back" href="/#shop"><ArrowLeft size={15} /> Continue shopping</Link>
      </header>
      <main className="checkout-shell">
        <header className="checkout-intro">
          <p className="eyebrow"><LockKeyhole size={14} /> PK CHECKOUT</p>
          <h1>Review your order<span>.</span></h1>
          <ol className="checkout-progress" aria-label="Checkout progress">
            <li aria-current="step"><span>1</span> Review</li>
            <li><span>2</span> {method === "cod" ? "Place order" : "Payment"}</li>
            <li><span>3</span> Confirmation</li>
          </ol>
        </header>
        {!ready ? <p className="checkout-loading" role="status">Loading your bag…</p> : cart.length === 0 ? (
          <section className="checkout-empty" aria-labelledby="checkout-empty-title">
            <span className="checkout-empty-icon"><ShoppingBag size={25} /></span>
            <h2 id="checkout-empty-title">Your bag is empty</h2>
            <p>Add a hoodie, shoes, or jeans to begin checkout.</p>
            <Link className="primary" href="/#shop">Shop the collection <ArrowRight size={18} /></Link>
          </section>
        ) : (
          <div className="checkout-layout">
            <section className="checkout-items" aria-labelledby="checkout-items-title">
              <div className="checkout-section-heading"><h2 id="checkout-items-title">In your bag</h2><span>{quantity} {quantity === 1 ? "item" : "items"}</span></div>
              <ul>
                {cart.map(item => {
                  const product = products[item.productId];
                  const colour = product.colors.find(option => option.id === item.color)!;
                  const label = `${product.name}, ${colour.name}, ${product.sizeLabel} ${item.size}`;
                  return (
                    <li className="checkout-line" key={variantKey(item)}>
                      <div className="checkout-photo" style={{ backgroundColor: colour.studio }}>
                        <Image src={product.photos.front} alt="" fill unoptimized sizes="96px" style={{ filter: colour.filter }} />
                      </div>
                      <div className="checkout-line-copy">
                        <h3>{product.name}</h3>
                        <p>{colour.name} <span aria-hidden="true">·</span> {product.sizeLabel} {item.size}</p>
                        <div className="checkout-line-actions">
                          <div className="checkout-quantity" role="group" aria-label={`Quantity for ${label}`}>
                            <button type="button" aria-label={`Decrease quantity for ${label}`} disabled={pending || item.quantity === 1} onClick={() => changeQuantity(item, -1)}><Minus size={14} /></button>
                            <output aria-label="Quantity">{item.quantity}</output>
                            <button type="button" aria-label={`Increase quantity for ${label}`} disabled={pending || item.quantity >= 10} onClick={() => changeQuantity(item, 1)}><Plus size={14} /></button>
                          </div>
                          <button type="button" className="checkout-remove" aria-label={`Remove ${label}`} disabled={pending} onClick={() => changeQuantity(item, "remove")}><Trash2 size={16} /></button>
                        </div>
                      </div>
                      <strong className="checkout-line-price">{money(product.price * item.quantity)}</strong>
                    </li>
                  );
                })}
              </ul>
              <div className="checkout-shipping"><MapPin size={18} /><div><strong>Delivery within India</strong><p>{method === "cod" ? "Enter an address for your test order below." : "Enter your shipping address on Stripe."}</p></div></div>
              {method === "cod" && (
                <form id="cod-delivery-form" className="cod-delivery" onSubmit={placeCodOrder}>
                  <h3>Delivery details</h3>
                  <p>Use sample contact and delivery details for this test order.</p>
                  <fieldset disabled={pending}>
                    <label>Full name<input name="name" autoComplete="shipping name" maxLength={80} required /></label>
                    <label>Mobile number<input name="phone" type="tel" inputMode="tel" autoComplete="shipping tel-national" pattern="(?:\+91 )?[0-9]{10}" maxLength={14} required /></label>
                    <label className="cod-address">Street address<input name="address" autoComplete="shipping street-address" minLength={5} maxLength={220} required /></label>
                    <label>City<input name="city" autoComplete="shipping address-level2" maxLength={70} required /></label>
                    <label>State<input name="state" autoComplete="shipping address-level1" maxLength={70} required /></label>
                    <label>PIN code<input name="pin" inputMode="numeric" autoComplete="shipping postal-code" pattern="[1-9][0-9]{5}" maxLength={6} required /></label>
                  </fieldset>
                </form>
              )}
            </section>

            <aside className="checkout-summary" aria-labelledby="checkout-summary-title" aria-busy={pending}>
              <div className="checkout-section-heading"><h2 id="checkout-summary-title">Order summary</h2><CreditCard size={19} /></div>
              <dl><div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div></dl>
              <div className="checkout-total"><span>Bag total <small>INR</small></span><strong aria-live="polite">{money(subtotal)}</strong></div>
              <fieldset className="checkout-methods" disabled={pending}>
                <legend>Payment method</legend>
                <label><input type="radio" name="method" checked={method === "stripe"} onChange={() => { setError(""); setMethod("stripe"); }} /><CreditCard size={17} /><span>Pay online <small>Stripe test checkout</small></span></label>
                <label><input type="radio" name="method" checked={method === "cod"} onChange={() => { setError(""); setMethod("cod"); }} /><Banknote size={17} /><span>Cash on Delivery <small>Generate a COD order slip</small></span></label>
              </fieldset>
              {method === "cod" ? (
                <button className="primary checkout-pay" type="submit" form="cod-delivery-form" disabled={pending}>
                  {pending ? <span className="checkout-spinner" aria-hidden="true" /> : <Banknote size={17} />}
                  {pending ? "Placing order…" : "Place COD order"}
                  {!pending && <ArrowRight size={18} />}
                </button>
              ) : (
                <button className="primary checkout-pay" type="button" disabled={pending} onClick={continueToStripe}>
                  {pending ? <span className="checkout-spinner" aria-hidden="true" /> : <LockKeyhole size={17} />}
                  {pending ? "Opening Stripe…" : "Continue to Stripe"}
                  {!pending && <ArrowRight size={18} />}
                </button>
              )}
              {error && <p className="notice" role="alert">{error}</p>}
              <p className="checkout-test"><ShieldCheck size={16} /> {method === "cod" ? "Test COD order. No payment is taken and no items are shipped." : "Test checkout. Stripe handles card entry on its own page."}</p>
              <Link className="receipt-preview-link" href="/checkout/preview">Preview the receipt <ArrowRight size={14} /></Link>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
