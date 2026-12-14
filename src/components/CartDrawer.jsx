import React, { useState } from 'react';
import { ArrowRight, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD, useStore } from '../context/StoreContext';

export default function CartDrawer({ isOpen, onClose, onCheckout }) {
  const {
    products,
    cart,
    totals,
    promoCode,
    promoError,
    promoLoading,
    addToCart,
    updateCartQty,
    removeFromCart,
    applyPromoCode,
    removePromoCode,
  } = useStore();
  const [promoInput, setPromoInput] = useState('');

  if (!isOpen) return null;

  const upsellItems = products.filter(
    (p) => !cart.some((c) => c.productId === p.id)
  ).slice(0, 2);

  const handlePromoSubmit = async (e) => {
    e.preventDefault();
    if (await applyPromoCode(promoInput)) {
      setPromoInput('');
    }
  };

  return (
    <div className="backdrop" role="dialog" aria-modal="true" aria-label="Shopping Bag" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h2 className="drawer-title">Your Bag ({totals.itemCount})</h2>
          </div>
          <button type="button" className="icon-btn" aria-label="Close bag" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="shipping-progress">
            {totals.qualifiesForFreeShipping && cart.length > 0 ? (
              <span>
                You unlocked <strong>complimentary express-care shipping</strong>.
              </span>
            ) : (
              <span>
                Add <strong>${totals.amountToFreeShipping}</strong> more to unlock free shipping ($
                {FREE_SHIPPING_THRESHOLD}+)
              </span>
            )}
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${cart.length === 0 ? 0 : totals.freeShippingProgress}%` }}
              />
            </div>
          </div>

          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
              <ShoppingBag size={36} strokeWidth={1.3} style={{ margin: '0 auto 12px' }} />
              <p className="font-serif" style={{ fontSize: '1.35rem', color: 'var(--text-primary)' }}>
                Your beauty bag is empty
              </p>
              <p style={{ fontSize: '0.86rem', marginTop: 6 }}>
                Explore our botanical serums, clean skin tints, and glossy lip peptides.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {cart.map((item) => (
                <div key={item.itemKey} className="cart-item">
                  <img src={item.image} alt={item.name} className="cart-thumb" />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <strong style={{ fontSize: '0.92rem', lineHeight: 1.25 }}>{item.name}</strong>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        style={{ color: 'var(--text-muted)' }}
                        onClick={() => removeFromCart(item.itemKey)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {item.swatch && (
                        <span
                          style={{
                            width: 11,
                            height: 11,
                            borderRadius: '50%',
                            background: item.swatch,
                            border: '1px solid rgba(0,0,0,0.2)',
                          }}
                        />
                      )}
                      <span>{item.variantLabel}</span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: 'auto',
                      }}
                    >
                      <div className="qty-control">
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Decrease quantity"
                          onClick={() => updateCartQty(item.itemKey, -1)}
                        >
                          −
                        </button>
                        <span className="qty-val">{item.quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Increase quantity"
                          onClick={() => updateCartQty(item.itemKey, 1)}
                        >
                          +
                        </button>
                      </div>
                      <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                        ${item.price * item.quantity}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {upsellItems.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <div
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  marginBottom: 10,
                }}
              >
                Complete Your Ritual
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {upsellItems.map((prod) => (
                  <div
                    key={prod.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: 10,
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      style={{ width: 46, height: 46, borderRadius: 8, objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{prod.name}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        ${prod.price} · {prod.variants[0].label}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => addToCart(prod, prod.variants[0], 1)}
                    >
                      <Plus size={13} /> Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-footer">
            {promoCode ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'var(--accent-sage-soft)',
                  color: 'var(--accent-sage)',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Tag size={14} /> {promoCode} ({totals.activePromo?.label})
                </span>
                <button type="button" onClick={removePromoCode} style={{ textDecoration: 'underline' }}>
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handlePromoSubmit} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="form-input"
                  style={{ flex: 1, height: 38 }}
                  placeholder="Promo code (e.g. GLOW15)"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                />
                <button type="submit" className="btn btn-outline btn-sm" disabled={promoLoading}>
                  {promoLoading ? 'Checking...' : 'Apply'}
                </button>
              </form>
            )}
            {promoError && (
              <p style={{ fontSize: '0.76rem', color: 'var(--accent-rose)' }}>{promoError}</p>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                <span>${totals.subtotal}</span>
              </div>
              {totals.discount > 0 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: 'var(--accent-sage)',
                  }}
                >
                  <span>Promo Savings</span>
                  <span>−${totals.discount}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Shipping</span>
                <span>{totals.qualifiesForFreeShipping ? 'Complimentary' : '$6'}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  paddingTop: 6,
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                <span>Estimated Total</span>
                <span>
                  ${totals.discountedSubtotal + (totals.qualifiesForFreeShipping ? 0 : 6)}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={onCheckout}
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
