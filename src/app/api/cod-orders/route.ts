import { NextResponse } from "next/server";
import { catalogProducts, parseCartItem, products, variantKey } from "@/lib/catalog";
import { readCodOrder, validCodId, writeCodOrder, type CodDelivery, type CodOrder } from "@/lib/cod-order";

export const runtime = "nodejs";

function parseDelivery(value: unknown): CodDelivery | null {
  if (!value || typeof value !== "object") return null;
  const fields = value as Partial<CodDelivery>;
  const name = typeof fields.name === "string" ? fields.name.trim() : "";
  const phone = typeof fields.phone === "string" ? fields.phone.trim() : "";
  const address = typeof fields.address === "string" ? fields.address.trim() : "";
  const city = typeof fields.city === "string" ? fields.city.trim() : "";
  const state = typeof fields.state === "string" ? fields.state.trim() : "";
  const pin = typeof fields.pin === "string" ? fields.pin.trim() : "";
  if (!name || name.length > 80 || !/^(?:\+91 )?\d{10}$/.test(phone) ||
    address.length < 5 || address.length > 220 || !city || city.length > 70 ||
    !state || state.length > 70 || !/^[1-9]\d{5}$/.test(pin)) return null;
  return { name, phone, address, city, state, pin };
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return NextResponse.json({ error: "Send a JSON request." }, { status: 415 });
  }

  const payload = await request.json().catch(() => null);
  const id: unknown = payload?.id;
  const delivery = parseDelivery(payload?.delivery);
  const raw: unknown = payload?.items;
  const limit = catalogProducts.reduce((count, product) => count + product.colors.length * product.sizes.length, 0);
  if (!validCodId(id) || !delivery || !Array.isArray(raw) || raw.length < 1 || raw.length > limit) {
    return NextResponse.json({ error: "Check your bag and enter valid delivery details." }, { status: 400 });
  }
  const variants = raw.map(parseCartItem);
  if (!variants.every(item => item !== null) || new Set(variants.map(variantKey)).size !== variants.length) {
    return NextResponse.json({ error: "Check the product, size and quantity of each item in your bag." }, { status: 400 });
  }

  const items = variants.map(variant => {
    const product = products[variant.productId];
    const colour = product.colors.find(option => option.id === variant.color);
    return {
      id: variantKey(variant),
      title: product.name,
      description: `${colour?.name} · ${product.sizeLabel} ${variant.size}`,
      variant,
      quantity: variant.quantity,
      amount: product.price * variant.quantity,
    };
  });
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const order: CodOrder = { id, createdAt: new Date().toISOString(), delivery, items, total };
  const url = "/checkout/cod/" + id;
  try {
    await writeCodOrder(order);
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === "EEXIST") {
      const existing = await readCodOrder(id);
      if (existing && JSON.stringify(existing.delivery) === JSON.stringify(delivery) &&
        JSON.stringify(existing.items.map(item => item.variant)) === JSON.stringify(variants)) {
        return NextResponse.json({ url });
      }
      if (existing) return NextResponse.json({ error: "This order reference is already in use. Review your details and try again." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not save the COD order. Please try again." }, { status: 503 });
  }
  return NextResponse.json({ url }, { status: 201 });
}
