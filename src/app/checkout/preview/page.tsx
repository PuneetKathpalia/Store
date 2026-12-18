import type { Metadata } from "next";
import OrderReceipt from "@/components/OrderReceipt";
import { catalogProducts } from "@/lib/catalog";
import type { ReceiptLine } from "@/lib/receipt";

export const metadata: Metadata = { title: "Sample receipt — PK" };

export default function ReceiptPreviewPage() {
  const items: ReceiptLine[] = catalogProducts.map(product => ({
    id: product.id,
    title: product.name,
    quantity: 1,
    amount: product.price,
    variant: { productId: product.id, color: product.defaultColour, size: product.defaultSize, quantity: 1 },
    description: `${product.colors.find(colour => colour.id === product.defaultColour)?.name} · ${product.sizeLabel} ${product.defaultSize}`,
  }));
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  return <OrderReceipt receipt={{ preview: true, reference: "PK-DEMO", paid: true, items, total, subtotal: total }} />;
}
