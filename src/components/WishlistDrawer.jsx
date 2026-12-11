import React from 'react';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';

export default function WishlistDrawer({ isOpen, onClose, onSelectProduct }) {
  const { wishlist, toggleWishlist, addToCart } = useStore();

  if (!isOpen) return null;

  const savedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div className="backdrop" role="dialog" aria-modal="true" aria-label="Saved Wishlist" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2 className="drawer-title">Saved Items ({savedProducts.length})</h2>
          <button type="button" className="icon-btn" aria-label="Close wishlist" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {savedProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
              <Heart size={36} strokeWidth={1.3} style={{ margin: '0 auto 12px' }} />
              <p className="font-serif" style={{ fontSize: '1.35rem', color: 'var(--text-primary)' }}>
                No saved essentials yet
              </p>
              <p style={{ fontSize: '0.86rem', marginTop: 6 }}>
                Tap the heart icon on any skincare or makeup piece to curate your shelf.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {savedProducts.map((product) => (
                <div key={product.id} className="cart-item">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="cart-thumb"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      onClose();
                      onSelectProduct(product, product.variants[0]);
                    }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <strong style={{ fontSize: '0.92rem' }}>{product.name}</strong>
                      <button
                        type="button"
                        aria-label={`Remove ${product.name} from wishlist`}
                        style={{ color: 'var(--text-muted)' }}
                        onClick={() => toggleWishlist(product)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {product.subCategory} · ${product.price}
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ alignSelf: 'flex-start', marginTop: 4 }}
                      onClick={() => addToCart(product, product.variants[0], 1)}
                    >
                      <ShoppingBag size={13} /> Move to Bag
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
