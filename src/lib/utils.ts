import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatPriceBRL(
  price: number | null | undefined,
): string | null {
  if (price === null || price === undefined || Number.isNaN(price)) {
    return null;
  }
  return brlFormatter.format(price);
}
