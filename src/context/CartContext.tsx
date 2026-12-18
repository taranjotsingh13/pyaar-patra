import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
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
  addToCart: (product: Product, variant: ProductVariant, quantity?: number, customNote?: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  saveOrder: (order: OrderRecord) => void;
  clearLastOrder: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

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

  const addToCart = (
    product: Product,
    variant: ProductVariant,
    quantity = 1,
    customNote?: string
  ) => {
    const cleanNote = customNote?.trim() || '';
    const key = `${product.id}__${variant.id}__${cleanNote}`;

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          key,
          product,
          variant,
          quantity,
          customNote: cleanNote || undefined,
        },
      ];
    });
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(key);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity } : item))
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setItems([]);
  };

  const saveOrder = (order: OrderRecord) => {
    setLastOrder(order);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(order));
    } catch {
      // ignore
    }
  };

  const clearLastOrder = () => {
    setLastOrder(null);
    try {
      localStorage.removeItem(ORDERS_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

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

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        shippingFee,
        total,
        lastOrder,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        saveOrder,
        clearLastOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
