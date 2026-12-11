import React, { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const NAV_ITEMS = [
  { id: 'all', label: 'Shop All' },
  { id: 'skincare', label: 'Skincare' },
  { id: 'makeup', label: 'Makeup' },
  { id: 'bestsellers', label: 'Bestsellers' },
  { id: 'new', label: 'New Arrivals' },
];

export default function Header({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenWishlist,
  onOpenQuiz,
}) {
  const { totals, wishlist } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (catId) => {
    onSelectCategory(catId);
    setMobileMenuOpen(false);
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <div className="announcement-bar">
        <span>Complimentary shipping on orders over $75</span>
        <span>·</span>
        <span>
          Use code <span className="announcement-code">GLOW15</span> for 15% off your ritual
        </span>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((o) => !o)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <a href="#top" className="brand-logo" onClick={() => onSelectCategory('all')}>
              <span className="brand-logo-title">Velvet &amp; Dew</span>
              <span className="brand-logo-sub">Botanical Skin &amp; Color</span>
            </a>
          </div>

          <nav className="header-nav" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${activeCategory === item.id ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className="nav-link"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--accent-rose)' }}
              onClick={onOpenQuiz}
            >
              <Sparkles size={14} />
              Skin Quiz
            </button>
          </nav>

          <div className="header-actions">
            <div className="search-box">
              <Search size={15} className="search-icon" />
              <input
                type="search"
                className="search-input"
                placeholder="Search serums, lip oil, SPF..."
                aria-label="Search products"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear"
                  aria-label="Clear search"
                  onClick={() => onSearchChange('')}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              type="button"
              className="icon-btn"
              aria-label="Open wishlist"
              onClick={onOpenWishlist}
            >
              <Heart size={20} />
              {wishlist.length > 0 && <span className="badge-count">{wishlist.length}</span>}
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="Open shopping bag"
              onClick={onOpenCart}
            >
              <ShoppingBag size={20} />
              {totals.itemCount > 0 && <span className="badge-count">{totals.itemCount}</span>}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            style={{
              padding: '14px 24px 20px',
              borderTop: '1px solid var(--border-subtle)',
              background: 'var(--bg-elevated)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div className="search-box" style={{ display: 'flex', width: '100%' }}>
              <Search size={15} className="search-icon" />
              <input
                type="search"
                className="search-input"
                style={{ width: '100%' }}
                placeholder="Search products or actives..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`tab-pill ${activeCategory === item.id ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                className="tab-pill"
                style={{ color: 'var(--accent-rose)', borderColor: 'var(--accent-rose)' }}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQuiz();
                }}
              >
                Skin &amp; Shade Quiz
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
