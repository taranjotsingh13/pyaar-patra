import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, OrderRecord, Product, ProductVariant } from '../types/shop';

const CART_STORAGE_KEY = 'pyaarpatra_bag_v1';
const ORDERS_STORAGE_KEY = 'pyaarpatra_orders_v1';

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_INR = 79;

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  lastOrder: OrderRecord | null;
  lastAnnouncement: string;
  bagPulseKey: number;
  addToCart: (
    product: Product,
    variant: ProductVariant,
    quantity?: number,
    customNote?: string,
    selectedBoxItems?: string[]
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  saveOrder: (order: OrderRecord) => void;
  clearLastOrder: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item.key === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0 &&
        Boolean(item.product?.id) &&
        typeof item.product?.price === 'number' &&
        Boolean(item.variant?.id)
    );
  } catch {
    return [];
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(loadStoredCart);
  const [lastAnnouncement, setLastAnnouncement] = useState('');
  const [bagPulseKey, setBagPulseKey] = useState(0);

  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(() => {
    try {
      const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as OrderRecord) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const addToCart = useCallback(
    (
      product: Product,
      variant: ProductVariant,
      quantity = 1,
      customNote?: string,
      selectedBoxItems?: string[]
    ) => {
      const safeQty = Math.max(1, Math.floor(quantity));
      const cleanNote = customNote?.trim() || '';
      const cleanBoxItems = selectedBoxItems?.length
        ? [...selectedBoxItems].sort()
        : [];
      const key = `${product.id}__${variant.id}__${cleanNote}__${cleanBoxItems.join(',')}`;

      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + safeQty } : i
          );
        }
        return [
          ...prev,
          {
            key,
            product,
            variant,
            quantity: safeQty,
            customNote: cleanNote || undefined,
            selectedBoxItems: cleanBoxItems.length > 0 ? cleanBoxItems : undefined,
          },
        ];
      });
      setBagPulseKey((k) => k + 1);
      setLastAnnouncement(`Added ${safeQty} ${product.name} (${variant.label}) to your shopping bag.`);
    },
    []
  );

  const removeItem = useCallback((key: string) => {
    setItems((prev) => {
      const target = prev.find((item) => item.key === key);
      if (target) {
        setLastAnnouncement(`Removed ${target.product.name} from your shopping bag.`);
      }
      return prev.filter((item) => item.key !== key);
    });
  }, []);

  const updateQuantity = useCallback(
    (key: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(key);
        return;
      }
      setItems((prev) =>
        prev.map((item) => (item.key === key ? { ...item, quantity } : item))
      );
    },
    [removeItem]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const saveOrder = useCallback((order: OrderRecord) => {
    setLastOrder(order);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(order));
    } catch {
      // ignore
    }
  }, []);

  const clearLastOrder = useCallback(() => {
    setLastOrder(null);
    try {
      localStorage.removeItem(ORDERS_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const { totalCount, subtotal, shippingFee, total } = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const sub = items.reduce((sum, item) => {
      const unitPrice = item.product.price + (item.variant.priceDelta ?? 0);
      return sum + unitPrice * item.quantity;
    }, 0);
    const ship = sub === 0 ? 0 : sub >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_INR;
    return {
      totalCount: count,
      subtotal: sub,
      shippingFee: ship,
      total: sub + ship,
    };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount,
      subtotal,
      shippingFee,
      total,
      lastOrder,
      lastAnnouncement,
      bagPulseKey,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
      saveOrder,
      clearLastOrder,
    }),
    [
      items,
      totalCount,
      subtotal,
      shippingFee,
      total,
      lastOrder,
      lastAnnouncement,
      bagPulseKey,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
      saveOrder,
      clearLastOrder,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
