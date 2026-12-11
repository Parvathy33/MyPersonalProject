import React, { useState } from 'react';
import { Check, Heart, ShieldCheck, Sparkles, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ProductModal({ product, initialVariant, onClose }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [selectedVariant, setSelectedVariant] = useState(
    initialVariant || product.variants[0]
  );
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const isSaved = wishlist.includes(product.id);
  const activePrice = selectedVariant?.price ?? product.price;

  return (
    <div className="backdrop center" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span
            style={{
              fontSize: '0.74rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              fontWeight: 600,
            }}
          >
            {product.category} · {product.subCategory}
          </span>
          <button type="button" className="icon-btn" aria-label="Close product details" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="pdp-grid">
          <div className="pdp-img-wrap">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="pdp-info">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <span className="product-rating">
                <Star size={15} fill="var(--accent-gold)" color="var(--accent-gold)" />
                {product.rating.toFixed(1)} · {product.reviewCount} verified reviews
              </span>
              {product.badge && (
                <span className="active-pill" style={{ fontWeight: 600, color: 'var(--accent-rose)' }}>
                  {product.badge}
                </span>
              )}
            </div>

            <h2 className="font-serif" style={{ fontSize: '2rem', lineHeight: 1.1 }}>
              {product.name}
            </h2>
            <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>${activePrice}</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              {product.description}
            </p>

            <div>
              <div
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  marginBottom: 8,
                  color: 'var(--text-secondary)',
                }}
              >
                {selectedVariant?.swatch ? 'Shade:' : 'Size:'}{' '}
                <strong style={{ color: 'var(--text-primary)' }}>{selectedVariant?.label}</strong>
              </div>
              <div className="variant-row">
                {product.variants.map((variant) =>
                  variant.swatch ? (
                    <button
                      key={variant.id}
                      type="button"
                      title={variant.label}
                      className={`swatch-btn ${selectedVariant?.id === variant.id ? 'active' : ''}`}
                      style={{ width: 28, height: 28, backgroundColor: variant.swatch }}
                      onClick={() => setSelectedVariant(variant)}
                    />
                  ) : (
                    <button
                      key={variant.id}
                      type="button"
                      className={`size-pill ${selectedVariant?.id === variant.id ? 'active' : ''}`}
                      style={{ padding: '7px 14px', fontSize: '0.8rem' }}
                      onClick={() => setSelectedVariant(variant)}
                    >
                      {variant.label} · ${variant.price ?? product.price}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 6 }}>
                Key Actives &amp; Formulation
              </div>
              <div className="actives-list">
                {product.actives.map((act) => (
                  <span key={act} className="active-pill">
                    {act}
                  </span>
                ))}
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-surface)',
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.84rem',
              }}
            >
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <Sparkles size={14} color="var(--accent-rose)" /> Application Ritual
              </strong>
              <p style={{ color: 'var(--text-secondary)' }}>{product.ritual}</p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6 }}>
              <div className="qty-control" style={{ height: 44 }}>
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span className="qty-val">{quantity}</span>
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  addToCart(product, selectedVariant, quantity);
                  onClose();
                }}
              >
                Add to Bag — ${activePrice * quantity}
              </button>

              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '12px 14px' }}
                aria-label="Toggle wishlist"
                onClick={() => toggleWishlist(product)}
              >
                <Heart
                  size={18}
                  color={isSaved ? 'var(--accent-rose)' : 'currentColor'}
                  fill={isSaved ? 'var(--accent-rose)' : 'none'}
                />
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                gap: 16,
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                paddingTop: 6,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <ShieldCheck size={14} color="var(--accent-sage)" /> Dermatologist Tested
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Check size={14} color="var(--accent-sage)" /> Vegan &amp; Cruelty-Free
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
