import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReceiptLine } from "./receipt";

export type CodDelivery = {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pin: string;
};

export type CodOrder = {
  id: string;
  createdAt: string;
  delivery: CodDelivery;
  total: number;
  items: ReceiptLine[];
};

export function validCodId(id: unknown): id is string {
  return typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id);
}

function orderDirectory() {
  return process.env.PK_COD_ORDERS_DIR || join(process.cwd(), "data", "cod-orders");
}

export async function readCodOrder(id: string): Promise<CodOrder | null> {
  if (!validCodId(id)) return null;
  try {
    return JSON.parse(await readFile(join(orderDirectory(), id + ".json"), "utf8")) as CodOrder;
  } catch {
    return null;
  }
}

export async function writeCodOrder(order: CodOrder) {
  const folder = orderDirectory();
  await mkdir(folder, { recursive: true, mode: 0o700 });
  await writeFile(join(folder, order.id + ".json"), JSON.stringify(order, null, 2), { flag: "wx", mode: 0o600 });
}
