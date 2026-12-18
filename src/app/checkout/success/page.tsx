import type { Metadata } from "next";
import OrderReceipt from "@/components/OrderReceipt";
import ClearBag from "@/components/ClearBag";
import { parseCartItem } from "@/lib/catalog";
import { testStripe } from "@/lib/stripe";
import type { ReceiptLine } from "@/lib/receipt";

export const metadata: Metadata = { title: "Order receipt — PK", robots: { index: false, follow: false } };

export default async function CheckoutResult({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  const stripe = testStripe();
  const session = stripe && typeof session_id === "string" && /^cs_test_[a-zA-Z0-9]+$/.test(session_id)
    ? await stripe.checkout.sessions.retrieve(session_id).catch(() => null)
    : null;
  const paid = session?.payment_status === "paid";

  const response = paid && stripe
    ? await stripe.checkout.sessions.listLineItems(session.id, { limit: 100, expand: ["data.price.product"] }).catch(() => null)
    : null;
  const items: ReceiptLine[] | undefined = response && !response.has_more ? response.data.map(line => {
    const expanded = line.price?.product;
    const product = expanded && typeof expanded !== "string" && !("deleted" in expanded) ? expanded : null;
    const quantity = line.quantity ?? 1;
    return {
      id: line.id,
      title: product?.name ?? line.description ?? "Order item",
      description: product?.description ?? undefined,
      quantity,
      amount: line.amount_total,
      variant: product ? parseCartItem({
        productId: product.metadata.product_id,
        color: product.metadata.color,
        size: product.metadata.size,
        quantity,
      }) ?? undefined : undefined,
    };
  }) : undefined;

  const opened = session ? new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
  }).format(session.created * 1000) + " IST" : undefined;

  return <>
    {paid && <ClearBag sessionId={session.id} />}
    <OrderReceipt receipt={{
      reference: session ? "PK-" + session.id.slice(-8).toUpperCase() : undefined,
      opened,
      paid,
      total: session?.amount_total ?? undefined,
      subtotal: session?.amount_subtotal ?? undefined,
      shipping: session?.total_details?.amount_shipping ?? undefined,
      tax: session?.total_details?.amount_tax ?? undefined,
      discount: session?.total_details?.amount_discount ?? undefined,
      items,
    }} />
  </>;
}

