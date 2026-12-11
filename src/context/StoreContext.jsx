import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const StoreContext = createContext(null);

const CART_STORAGE_KEY = 'vd_cart_v1';
const WISHLIST_STORAGE_KEY = 'vd_wishlist_v1';
export const FREE_SHIPPING_THRESHOLD = 75;

const PROMO_CODES = {
  GLOW15: { type: 'percent', value: 15, label: '15% off your ritual' },
  WELCOME10: { type: 'fixed', value: 10, label: '$10 off your order' },
};

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState(() => readStorage(WISHLIST_STORAGE_KEY, []));
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message) => {
    setToast({ id: Date.now(), message });
  };

  const addToCart = (product, variant, quantity = 1) => {
    const selectedVariant = variant || product.variants[0];
    const itemKey = `${product.id}__${selectedVariant.id}`;
    const unitPrice = selectedVariant.price ?? product.price;

    setCart((prev) => {
      const existing = prev.find((item) => item.itemKey === itemKey);
      if (existing) {
        return prev.map((item) =>
          item.itemKey === itemKey ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          itemKey,
          productId: product.id,
          name: product.name,
          category: product.category,
          image: product.image,
          variantId: selectedVariant.id,
          variantLabel: selectedVariant.label,
          swatch: selectedVariant.swatch || null,
          price: unitPrice,
          quantity,
        },
      ];
    });

    showToast(`Added ${product.name} (${selectedVariant.label}) to your bag`);
  };

  const updateCartQty = (itemKey, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.itemKey === itemKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (itemKey) => {
    setCart((prev) => prev.filter((item) => item.itemKey !== itemKey));
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode('');
    setPromoError('');
  };

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.includes(product.id);
      const next = exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
      showToast(
        exists
          ? `Removed ${product.name} from saved items`
          : `Saved ${product.name} to your wishlist`
      );
      return next;
    });
  };

  const applyPromoCode = (rawCode) => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      setPromoError('Enter a promo code to apply.');
      return false;
    }
    if (!PROMO_CODES[normalized]) {
      setPromoError('Invalid code. Try GLOW15 or WELCOME10.');
      return false;
    }
    setPromoCode(normalized);
    setPromoError('');
    showToast(`Promo code ${normalized} applied`);
    return true;
  };

  const removePromoCode = () => {
    setPromoCode('');
    setPromoError('');
  };

  const totals = useMemo(() => {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let discount = 0;
    const activePromo = promoCode ? PROMO_CODES[promoCode] : null;
    if (activePromo && subtotal > 0) {
      discount =
        activePromo.type === 'percent'
          ? Math.round((subtotal * activePromo.value) / 100)
          : Math.min(subtotal, activePromo.value);
    }

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);
    const freeShippingProgress = Math.min(
      100,
      Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
    );

    return {
      itemCount,
      subtotal,
      discount,
      activePromo,
      discountedSubtotal,
      amountToFreeShipping,
      freeShippingProgress,
      qualifiesForFreeShipping: discountedSubtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0,
    };
  }, [cart, promoCode]);

  const value = {
    cart,
    wishlist,
    promoCode,
    promoError,
    toast,
    totals,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    applyPromoCode,
    removePromoCode,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
