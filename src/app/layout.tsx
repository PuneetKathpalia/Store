import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PK — Hoodies, Shoes & Denim",
  description: "Shop PK heavyweight hoodies, low-top shoes and straight-leg denim.",
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
