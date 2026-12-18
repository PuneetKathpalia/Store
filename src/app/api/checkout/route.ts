import { NextResponse } from "next/server";
import { catalogProducts, hoodie, parseCartItem, products, variantKey } from "@/lib/catalog";
import { testStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const rawItems: unknown = payload?.items;
  const variantLimit = catalogProducts.reduce((count, product) => count + product.colors.length * product.sizes.length, 0);
  if (!Array.isArray(rawItems) || rawItems.length < 1 || rawItems.length > variantLimit) {
    return NextResponse.json({ error: "Select a valid color, size, and quantity." }, { status: 400 });
  }
  const items = rawItems.map(parseCartItem);
  if (!items.every(item => item !== null)) {
    return NextResponse.json({ error: "Select a valid product, color, size, and quantity." }, { status: 400 });
  }
  if (new Set(items.map(variantKey)).size !== items.length) {
    return NextResponse.json({ error: "Combine matching items before checking out." }, { status: 400 });
  }

  const stripe = testStripe();
  const appUrl = process.env.APP_URL;
  if (!stripe || !appUrl) {
    return NextResponse.json({ error: "Test checkout is unavailable until a Stripe test key and app URL are configured." }, { status: 503 });
  }

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      success_url: new URL("/checkout/success?session_id={CHECKOUT_SESSION_ID}", appUrl).href,
      cancel_url: new URL("/?cancelled=1", appUrl).href,
      shipping_address_collection: { allowed_countries: ["IN"] },
      line_items: items.map(item => {
        const product = products[item.productId];
        return {
          quantity: item.quantity,
          price_data: {
            currency: hoodie.currency,
            unit_amount: product.price,
            product_data: {
              name: product.name,
              description: product.colors.find(color => color.id === item.color)?.name + " / " + product.sizeLabel + " " + item.size,
              metadata: { product_id: product.id, color: item.color, size: item.size },
            },
          },
        };
      }),
    });
    if (!session.url) throw new Error("Missing Stripe Checkout URL");
    return NextResponse.json({ url: session.url, id: session.id });
  } catch {
    return NextResponse.json({ error: "Could not open Stripe Checkout. Try again in a moment." }, { status: 502 });
  }
}
