import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OrderReceipt from "@/components/OrderReceipt";
import { readCodOrder } from "@/lib/cod-order";

export const metadata: Metadata = { title: "COD order slip — PK", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function CodSlip({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await readCodOrder(id);
  if (!order) notFound();
  const opened = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
  }).format(new Date(order.createdAt)) + " IST";
  return <OrderReceipt receipt={{
    reference: "PK-COD-" + order.id.slice(0, 8).toUpperCase(),
    opened,
    paid: false,
    method: "cod",
    destination: `${order.delivery.city}, ${order.delivery.state} ${order.delivery.pin}, India`,
    total: order.total,
    subtotal: order.total,
    items: order.items,
  }} />;
}
