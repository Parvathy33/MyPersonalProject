import React, { useState } from 'react';
import { Heart, Plus, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ProductCard({ product, onQuickView }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const selectedVariant = product.variants[selectedVariantIdx] || product.variants[0];
  const displayPrice = selectedVariant.price ?? product.price;
  const isSaved = wishlist.includes(product.id);

  const badgeClass =
    product.badge === 'Bestseller'
      ? 'bestseller'
      : product.badge === 'New'
      ? 'new'
      : 'clean';

  return (
    <article className="product-card" data-testid={`product-card-${product.id}`}>
      <div className="product-media" onClick={() => onQuickView(product, selectedVariant)}>
        <img
          src={product.image}
          alt={product.name}
          className="product-image"
          loading="lazy"
        />
        {product.badge && (
          <span className={`product-badge ${badgeClass}`}>{product.badge}</span>
        )}
        <button
          type="button"
          className={`wishlist-toggle ${isSaved ? 'active' : ''}`}
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
        >
          <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
        </button>

        <button
          type="button"
          className="quick-view-pill"
          onClick={(e) => {
            e.stopPropagation();
            onQuickView(product, selectedVariant);
          }}
        >
          Quick View &amp; Ritual
        </button>
      </div>

      <div className="product-body">
        <div className="product-meta-row">
          <span style={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {product.subCategory}
          </span>
          <span className="product-rating">
            <Star size={13} fill="var(--accent-gold)" color="var(--accent-gold)" />
            {product.rating.toFixed(1)}
            <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
              ({product.reviewCount})
            </span>
          </span>
        </div>

        <h3
          className="product-title"
          onClick={() => onQuickView(product, selectedVariant)}
        >
          {product.name}
        </h3>
        <p className="product-subtitle">{product.tagline}</p>

        <div className="variant-row">
          {product.variants.map((variant, idx) =>
            variant.swatch ? (
              <button
                key={variant.id}
                type="button"
                title={variant.label}
                aria-label={`Select shade ${variant.label}`}
                className={`swatch-btn ${idx === selectedVariantIdx ? 'active' : ''}`}
                style={{ backgroundColor: variant.swatch }}
                onClick={() => setSelectedVariantIdx(idx)}
              />
            ) : (
              <button
                key={variant.id}
                type="button"
                className={`size-pill ${idx === selectedVariantIdx ? 'active' : ''}`}
                onClick={() => setSelectedVariantIdx(idx)}
              >
                {variant.label}
              </button>
            )
          )}
        </div>
        {selectedVariant.swatch && (
          <span className="variant-label">{selectedVariant.label}</span>
        )}

        <div className="product-footer">
          <span className="product-price">${displayPrice}</span>
          <button
            type="button"
            className="add-bag-btn"
            onClick={() => addToCart(product, selectedVariant, 1)}
          >
            <Plus size={14} />
            Add to Bag
          </button>
        </div>
      </div>
    </article>
  );
}
