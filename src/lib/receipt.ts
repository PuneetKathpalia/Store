import type { CartItem } from "./catalog";

export type ReceiptLine = {
  id: string;
  title: string;
  variant?: CartItem;
  description?: string;
  quantity: number;
  amount: number;
};

export type Receipt = {
  method?: "cod";
  destination?: string;
  preview?: boolean;
  reference?: string;
  opened?: string;
  paid: boolean;
  total?: number;
  subtotal?: number;
  shipping?: number;
  tax?: number;
  discount?: number;
  items?: ReceiptLine[];
};
