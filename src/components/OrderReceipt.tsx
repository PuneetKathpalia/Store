import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Banknote, Check, CreditCard, MapPin, PackageCheck, PackageOpen, ShoppingBag, Truck } from "lucide-react";
import { money, products } from "@/lib/catalog";
import type { Receipt } from "@/lib/receipt";
import ReceiptActions from "./ReceiptActions";

export default function OrderReceipt({ receipt }: { receipt: Receipt }) {
  const cod = receipt.method === "cod";
  const stages = cod ? [
    { title: "Order placed", detail: receipt.opened ?? "Test order recorded", done: true, Icon: ShoppingBag },
    { title: "COD slip generated", detail: "Ready to download or print", done: true, Icon: PackageCheck },
    { title: "Cash on Delivery", detail: "Payment due on delivery", done: false, Icon: Banknote },
    { title: "Shipment", detail: "Test orders do not ship", done: false, Icon: Truck },
  ] : [
    { title: "Checkout opened", detail: receipt.preview ? "Sample checkout" : receipt.opened ?? "Session awaits verification", done: Boolean(receipt.reference), Icon: ShoppingBag },
    { title: "Test payment", detail: receipt.paid ? "Confirmed" : "Awaiting confirmation", done: receipt.paid, Icon: CreditCard },
    { title: "Receipt", detail: receipt.paid ? "Ready to view" : "Available after payment", done: receipt.paid, Icon: PackageCheck },
    { title: "Shipment", detail: "Test orders do not ship", done: false, Icon: Truck },
  ];
  const quantity = receipt.items?.reduce((total, item) => total + item.quantity, 0);

  return <div className="checkout-page receipt-page">
    <header className="checkout-masthead">
      <Link className="brand" href="/" aria-label="PK home"><span className="brand-icon" aria-hidden="true">PK</span></Link>
      <Link className="checkout-back" href="/#shop"><ArrowLeft size={15} /> Continue shopping</Link>
    </header>
    <main className="checkout-shell receipt-shell">
      <section className="receipt-hero" aria-labelledby="receipt-title">
        <div>
          <p className="receipt-badge" data-paid={receipt.paid}>{receipt.paid && <Check size={14} />}{cod ? "Cash on Delivery · Test order" : receipt.preview ? "Sample receipt" : receipt.paid ? "Test payment confirmed" : "Payment unconfirmed"}</p>
          <h1 id="receipt-title">{cod ? "COD order slip." : receipt.preview ? "Your order receipt." : receipt.paid ? "Your test order is confirmed." : "Payment unconfirmed."}</h1>
          <p>{receipt.reference ? `Reference ${receipt.reference}` : "PK test checkout"}{receipt.opened && ` · ${receipt.opened}`}</p>
        </div>
        {receipt.total !== undefined && <div className="receipt-total"><span>{cod ? "Amount due on delivery" : receipt.paid ? "Test total paid" : "Checkout total"}</span><strong>{money(receipt.total)}</strong><small>INR</small></div>}
      </section>
      <ReceiptActions receipt={receipt} />
      <section className="receipt-panel receipt-journey" aria-labelledby="journey-title">
        <h2 id="journey-title">Order journey</h2>
        <ol>{stages.map(({ title, detail, done, Icon }) => <li key={title} data-done={done}>
          <span className="receipt-step-icon" aria-hidden="true"><Icon size={20} strokeWidth={1.7} /></span>
          <div><strong>{title}</strong><span>{detail}</span></div>
        </li>)}</ol>
      </section>
      <div className="receipt-layout">
        <section className="receipt-panel receipt-details" aria-labelledby="receipt-items-title">
          <div className="checkout-section-heading">
            <h2 id="receipt-items-title">Order details</h2>
            {quantity !== undefined && <span>{quantity} {quantity === 1 ? "item" : "items"}</span>}
          </div>
          {receipt.items?.length ? <ul>{receipt.items.map(item => {
            const product = item.variant ? products[item.variant.productId] : null;
            const colour = product?.colors.find(option => option.id === item.variant?.color);
            return <li key={item.id}>
              <div className="receipt-thumb" style={{ backgroundColor: colour?.studio }}>
                {product ? <Image src={product.photos.front} alt="" fill sizes="58px" unoptimized style={{ filter: colour?.filter }} /> : <PackageOpen size={19} />}
              </div>
              <div><strong>{item.title}</strong><p>{item.description && `${item.description} · `}Qty {item.quantity}</p></div>
              <strong>{money(item.amount)}</strong>
            </li>;
          })}</ul> : <p className="receipt-muted">{receipt.paid ? "Line items are currently unavailable. Check the Stripe test dashboard for details." : "Order details are available once Stripe verifies payment."}</p>}
          {receipt.subtotal !== undefined && <dl className="receipt-breakdown">
            <div><dt>Subtotal</dt><dd>{money(receipt.subtotal)}</dd></div>
            {Boolean(receipt.shipping) && <div><dt>Shipping</dt><dd>{money(receipt.shipping!)}</dd></div>}
            {Boolean(receipt.discount) && <div><dt>Discount</dt><dd>−{money(receipt.discount!)}</dd></div>}
            {Boolean(receipt.tax) && <div><dt>Tax</dt><dd>{money(receipt.tax!)}</dd></div>}
          </dl>}
        </section>
        <aside className="receipt-aside" aria-label="Payment and delivery">
          <section className="receipt-panel">{cod ? <Banknote size={19} /> : <CreditCard size={19} />}<div><h2>Payment</h2><p>{cod ? "Cash on Delivery. No payment has been collected." : receipt.preview ? "Sample Stripe test payment" : receipt.paid ? "Stripe confirmed the test payment." : "Stripe has not confirmed a payment for this page."}</p></div></section>
          <section className="receipt-panel"><MapPin size={19} /><div><h2>Delivery</h2>{receipt.destination && <p>{receipt.destination}</p>}<p>Test orders do not ship. Live tracking and returns are pending.</p></div></section>
          <Link className="receipt-help" href="/#shipping">Shipping &amp; returns <ArrowRight size={17} /></Link>
          {!receipt.paid && !cod && <Link className="primary" href="/checkout">Back to checkout <ArrowRight size={17} /></Link>}
          {!receipt.paid && !cod && <Link className="checkout-back" href="/checkout/preview">View a sample receipt <ArrowRight size={15} /></Link>}
        </aside>
      </div>
    </main>
  </div>;
}
