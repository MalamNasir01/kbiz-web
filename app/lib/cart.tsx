import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { PicturedProduct } from "./productImage";

export interface CartItem {
  variantId: string;
  productName: string;
  productSlug: string;
  sizeLabel: string;
  uomCode: string;
  sku: string;
  retailPriceKobo: number;
  wholesalePriceKobo: number;
  minWholesaleQty: number;
  /** Missing on carts saved before pictures were added. */
  picture?: PicturedProduct;
  qty: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  updateQty: (variantId: string, qty: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
}

// New name when the site became paint only, so an old cart cannot hold other goods
const STORAGE_KEY = "kbiz_cart_paint_v1";
const CartContext = createContext<CartContextValue | null>(null);

export function effectiveUnitPriceKobo(item: CartItem): number {
  return item.qty >= item.minWholesaleQty ? item.wholesalePriceKobo : item.retailPriceKobo;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persist = useCallback((next: CartItem[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }, []);

  const addItem = useCallback(
    (incoming: Omit<CartItem, "qty">, qty = 1) => {
      const existing = items.find((i) => i.variantId === incoming.variantId);
      if (existing) {
        persist(
          items.map((i) =>
            i.variantId === incoming.variantId ? { ...i, qty: i.qty + qty } : i,
          ),
        );
      } else {
        persist([...items, { ...incoming, qty }]);
      }
    },
    [items, persist],
  );

  const updateQty = useCallback(
    (variantId: string, qty: number) => {
      if (qty <= 0) {
        persist(items.filter((i) => i.variantId !== variantId));
      } else {
        persist(items.map((i) => (i.variantId === variantId ? { ...i, qty } : i)));
      }
    },
    [items, persist],
  );

  const removeItem = useCallback(
    (variantId: string) => persist(items.filter((i) => i.variantId !== variantId)),
    [items, persist],
  );

  const clearCart = useCallback(() => persist([]), [persist]);

  const totalCount = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider
      value={{ items, totalCount, addItem, updateQty, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
