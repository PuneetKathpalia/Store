import type { Metadata } from "next";
import CheckoutReview from "@/components/CheckoutReview";

export const metadata: Metadata = { title: "Checkout — PK" };

export default function CheckoutPage() {
  return <CheckoutReview />;
}
