import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT_BDT } from '../constants/catalog';
import { CartContext } from './cartContext';

const CART_STORAGE_KEY = 'auratech_cart_v1';

function readStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(readStoredCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = useCallback(
    (product, quantity = 1) => {
      if (!product?._id) return;
      if (Number(product.stock) <= 0) {
        toast.error('This item is currently out of stock');
        return;
      }

      const existing = cartItems.find((item) => item._id === product._id);
      if (existing) {
        const nextQty = Math.min(Number(product.stock), existing.quantity + quantity);
        if (nextQty === existing.quantity) {
          toast.error(`Only ${product.stock} units available in stock`);
          return;
        }
        setCartItems((prev) =>
          prev.map((item) =>
            item._id === product._id ? { ...item, quantity: nextQty } : item
          )
        );
        toast.success(`Updated "${product.title}" quantity in cart`);
        return;
      }

      setCartItems((prev) => [
        ...prev,
        {
          _id: product._id,
          title: product.title,
          brand: product.brand,
          price: Number(product.price),
          stock: Number(product.stock),
          imageUrl: product.imageUrl,
          category: product.category,
          quantity: Math.min(Number(product.stock), Math.max(1, quantity)),
        },
      ]);
      toast.success(`Added "${product.title}" to cart`);
    },
    [cartItems]
  );

  const updateQuantity = useCallback((productId, nextQuantity) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item._id !== productId) return item;
          const clamped = Math.min(Number(item.stock), Math.max(0, nextQuantity));
          return { ...item, quantity: clamped };
        })
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCartItems((prev) => prev.filter((item) => item._id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const totals = useMemo(() => {
    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cartItems.reduce(
      (sum, item) => sum + Number(item.price) * item.quantity,
      0
    );
    const shippingFee =
      subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT_BDT;
    const total = subtotal + shippingFee;
    return { itemCount, subtotal, shippingFee, total };
  }, [cartItems]);

  const value = {
    cartItems,
    isDrawerOpen,
    setIsDrawerOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    ...totals,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
