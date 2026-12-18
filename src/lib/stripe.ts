import Stripe from "stripe";

export function testStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  return key?.startsWith("sk_test_") ? new Stripe(key) : null;
}
