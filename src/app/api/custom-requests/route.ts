import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { catalogProducts } from "@/lib/catalog";
import { normalizeHex } from "@/lib/colour";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return NextResponse.json({ error: "Send a JSON request." }, { status: 415 });
  }

  const payload = await request.json().catch(() => null);
  const product = catalogProducts.find(option => option.id === payload?.productId);
  const size = payload?.size;
  const colour = typeof payload?.colour === "string" ? normalizeHex(payload.colour) : null;
  const email = typeof payload?.email === "string" ? payload.email.trim() : "";
  if (!product || typeof size !== "string" || !product.sizes.includes(size) || !colour ||
    email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Choose a product, valid size and HEX colour, and enter your email." }, { status: 400 });
  }

  const id = randomUUID();
  const directory = process.env.PK_CUSTOM_REQUESTS_DIR || join(process.cwd(), "data", "custom-requests");
  const record = { id, productId: product.id, product: product.name, size, colour, email, createdAt: new Date().toISOString() };
  try {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    await writeFile(join(directory, id + ".json"), JSON.stringify(record, null, 2), { flag: "wx", mode: 0o600 });
  } catch {
    return NextResponse.json({ error: "Your request could not be saved. Please try again." }, { status: 503 });
  }

  return NextResponse.json({ reference: id }, { status: 201 });
}
