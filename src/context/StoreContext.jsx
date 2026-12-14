import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCatalog, validatePromo } from '../api/client';
import { CONCERN_FILTERS, PRODUCTS as FALLBACK_PRODUCTS } from '../data/products';

const StoreContext = createContext(null);

const CART_STORAGE_KEY = 'vd_cart_v1';
const WISHLIST_STORAGE_KEY = 'vd_wishlist_v1';
export const FREE_SHIPPING_THRESHOLD = 75;

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [concerns, setConcerns] = useState(CONCERN_FILTERS);
  const [productsLoading, setProductsLoading] = useState(true);
  const [cart, setCart] = useState(() => readStorage(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState(() => readStorage(WISHLIST_STORAGE_KEY, []));
  const [promoCode, setPromoCode] = useState('');
  const [activePromo, setActivePromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchCatalog()
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
        if (Array.isArray(data.concerns) && data.concerns.length > 0) {
          setConcerns(data.concerns);
        }
      })
      .catch(() => {
        // Keep bundled fallback catalog if API is unavailable
      })
      .finally(() => {
        if (!cancelled) setProductsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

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
    setActivePromo(null);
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

  const applyPromoCode = async (rawCode) => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      setPromoError('Enter a promo code to apply.');
      return false;
    }

    setPromoLoading(true);
    setPromoError('');
    try {
      const data = await validatePromo(normalized);
      setPromoCode(data.code);
      setActivePromo(data.promo);
      showToast(`Promo code ${data.code} applied`);
      return true;
    } catch (err) {
      setPromoError(err.message || 'Unable to verify promo code.');
      return false;
    } finally {
      setPromoLoading(false);
    }
  };

  const removePromoCode = () => {
    setPromoCode('');
    setActivePromo(null);
    setPromoError('');
  };

  const totals = useMemo(() => {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let discount = 0;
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
  }, [cart, activePromo]);

  const value = {
    products,
    concerns,
    productsLoading,
    cart,
    wishlist,
    promoCode,
    promoError,
    promoLoading,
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
