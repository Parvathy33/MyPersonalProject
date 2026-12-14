import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Droplets,
  HeartHandshake,
  Leaf,
  Sparkles,
} from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { subscribeNewsletter } from './api/client';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import WishlistDrawer from './components/WishlistDrawer';
import CheckoutModal from './components/CheckoutModal';
import SkinQuizModal from './components/SkinQuizModal';
import Toast from './components/Toast';

function Storefront() {
  const { products, concerns } = useStore();
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeConcern, setActiveConcern] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');

  const [quickViewState, setQuickViewState] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterJoined, setNewsletterJoined] = useState(false);
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((product) => {
      if (activeCategory === 'skincare' && product.category !== 'skincare') return false;
      if (activeCategory === 'makeup' && product.category !== 'makeup') return false;
      if (activeCategory === 'bestsellers' && !product.isBestseller) return false;
      if (activeCategory === 'new' && !product.isNew) return false;

      if (activeConcern !== 'all' && !product.concerns.includes(activeConcern)) {
        return false;
      }

      if (q) {
        const haystack = [
          product.name,
          product.subCategory,
          product.category,
          product.tagline,
          ...product.actives,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    }
    return list;
  }, [products, activeCategory, activeConcern, sortBy, searchQuery]);

  const scrollToCatalog = (categoryId) => {
    if (categoryId) setActiveCategory(categoryId);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterLoading(true);
    setNewsletterError('');
    try {
      const result = await subscribeNewsletter(newsletterEmail);
      if (result?.persisted === false) {
        setNewsletterError('Subscription was not saved to the database. Please check DATABASE_URL.');
        return;
      }
      setNewsletterJoined(true);
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterError(err.message || 'Unable to subscribe right now.');
    } finally {
      setNewsletterLoading(false);
    }
  };

  return (
    <div id="top">
      <Header
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenQuiz={() => setQuizOpen(true)}
      />

      <main className="container">
        {/* Hero Section */}
        <section className="hero" aria-label="Featured Collection">
          <div className="hero-card">
            <div className="hero-content">
              <span className="hero-eyebrow">
                <Sparkles size={13} /> Winter Skin &amp; Color Atelier
              </span>
              <h1 className="hero-title">
                Skin-first rituals, <em>velvet</em> modern color.
              </h1>
              <p className="hero-desc">
                Clinically proven barrier serums paired with breathable mineral tints and
                peptide lip glazes—crafted to nourish skin beneath every sweep of color.
              </p>

              <div className="hero-ctas">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => scrollToCatalog('skincare')}
                >
                  Shop Skincare <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => scrollToCatalog('makeup')}
                >
                  Explore Makeup
                </button>
                <button
                  type="button"
                  className="btn btn-accent"
                  onClick={() => setQuizOpen(true)}
                >
                  Take Skin Quiz
                </button>
              </div>

              <div className="hero-metrics">
                <div>
                  <div className="metric-value">100%</div>
                  <div className="metric-label">Vegan &amp; Cruelty-Free</div>
                </div>
                <div>
                  <div className="metric-value">4.9 ★</div>
                  <div className="metric-label">3,400+ Reviews</div>
                </div>
                <div>
                  <div className="metric-value">Free $75+</div>
                  <div className="metric-label">Carbon-Neutral Shipping</div>
                </div>
              </div>
            </div>

            <div className="hero-media">
              <img
                src="/images/hero.jpg"
                alt="Velvet and Dew skincare serums, silk cream, and satin liquid blush on travertine stone"
                className="hero-image"
              />
              <div className="hero-floating-tag">
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: 'var(--accent-rose-soft)',
                    color: 'var(--accent-rose)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Droplets size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                    Barrier Glow Set
                  </div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                    Code GLOW15 saves 15% today
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="trust-strip">
            <div className="trust-item">
              <div className="trust-icon">
                <Leaf size={18} />
              </div>
              <div>
                <div className="trust-title">Clean Botanical Actives</div>
                <div className="trust-sub">Zero parabens, PEGs, or silicones</div>
              </div>
            </div>
            <div className="trust-item">
              <div className="trust-icon">
                <Award size={18} />
              </div>
              <div>
                <div className="trust-title">Dermatologist Tested</div>
                <div className="trust-sub">Safe for sensitive &amp; reactive skin</div>
              </div>
            </div>
            <div className="trust-item">
              <div className="trust-icon">
                <HeartHandshake size={18} />
              </div>
              <div>
                <div className="trust-title">Shade Match Guarantee</div>
                <div className="trust-sub">Complimentary 30-day exchanges</div>
              </div>
            </div>
            <div className="trust-item">
              <div className="trust-icon">
                <Sparkles size={18} />
              </div>
              <div>
                <div className="trust-title">2 Free Deluxe Samples</div>
                <div className="trust-sub">Included in every atelier parcel</div>
              </div>
            </div>
          </div>
        </section>

        {/* Product Catalog Section */}
        <section id="catalog" className="section" aria-label="Product Catalog">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Curated Collection</div>
              <h2 className="section-title">Skincare &amp; Clean Color Essentials</h2>
            </div>
            <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Showing {filteredProducts.length} of {products.length} formulas
            </span>
          </div>

          <div className="filters-bar">
            <div className="filter-top-row">
              <div className="category-tabs" role="tablist" aria-label="Product categories">
                {[
                  { id: 'all', label: 'All Formulas' },
                  { id: 'skincare', label: 'Skincare' },
                  { id: 'makeup', label: 'Makeup' },
                  { id: 'bestsellers', label: 'Bestsellers' },
                  { id: 'new', label: 'New Arrivals' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat.id}
                    className={`tab-pill ${activeCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="filter-controls">
                <label htmlFor="sort-select" className="sr-only">
                  Sort products
                </label>
                <select
                  id="sort-select"
                  className="select-control"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="rating">Sort: Top Rated</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className="concern-pills" aria-label="Filter by skin or makeup concern">
              {concerns.map((concern) => (
                <button
                  key={concern.id}
                  type="button"
                  className={`concern-chip ${activeConcern === concern.id ? 'active' : ''}`}
                  onClick={() => setActiveConcern(concern.id)}
                >
                  {concern.label}
                </button>
              ))}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '54px 24px',
                textAlign: 'center',
              }}
            >
              <p className="font-serif" style={{ fontSize: '1.6rem' }}>
                No matching formulas found
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '6px 0 18px' }}>
                Try clearing your search or selecting another concern filter.
              </p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setActiveCategory('all');
                  setActiveConcern('all');
                  setSearchQuery('');
                }}
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={(prod, variant) => setQuickViewState({ product: prod, variant })}
                />
              ))}
            </div>
          )}
        </section>

        {/* Interactive Skin & Shade Quiz Callout */}
        <section className="section" aria-label="Personalized Ritual Finder">
          <div className="quiz-banner">
            <div>
              <span
                style={{
                  fontSize: '0.74rem',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: 'var(--accent-gold)',
                  fontWeight: 600,
                }}
              >
                30-Second Consultation
              </span>
              <h2 className="quiz-banner-title">
                Not sure where to start? Build your custom routine.
              </h2>
              <p className="quiz-banner-desc">
                Answer three quick questions about your skin barrier, luminosity goals, and
                favorite makeup finish to unlock a tailored 3-step skincare &amp; color edit.
              </p>
              <button type="button" className="btn btn-accent" onClick={() => setQuizOpen(true)}>
                Start Ritual Quiz <ArrowRight size={16} />
              </button>
            </div>

            <div className="quiz-preview-cards">
              <div className="quiz-step-pill">
                <div className="quiz-step-num">01 · Skin Feel</div>
                <div className="quiz-step-text">Dry, Balanced, Sensitive, or Dewy</div>
              </div>
              <div className="quiz-step-pill">
                <div className="quiz-step-num">02 · Primary Focus</div>
                <div className="quiz-step-text">Barrier Bounce or Luminous Glow</div>
              </div>
              <div className="quiz-step-pill">
                <div className="quiz-step-num">03 · Color Finish</div>
                <div className="quiz-step-text">Bare-Skin Tint or Satin Flush</div>
              </div>
              <div className="quiz-step-pill">
                <div className="quiz-step-num">Result</div>
                <div className="quiz-step-text">1-Click Routine Bundle</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="brand-logo-title" style={{ fontSize: '1.5rem' }}>
                Velvet &amp; Dew
              </div>
              <p
                style={{
                  fontSize: '0.86rem',
                  color: 'rgba(250, 247, 244, 0.72)',
                  marginTop: 12,
                  maxWidth: '34ch',
                }}
              >
                Thoughtfully formulated botanical skincare and skin-loving color cosmetics
                crafted in small batches.
              </p>
            </div>

            <div>
              <div className="footer-heading">Shop</div>
              <div className="footer-links">
                <button type="button" style={{ textAlign: 'left' }} onClick={() => scrollToCatalog('skincare')}>
                  Skincare Rituals
                </button>
                <button type="button" style={{ textAlign: 'left' }} onClick={() => scrollToCatalog('makeup')}>
                  Clean Makeup
                </button>
                <button type="button" style={{ textAlign: 'left' }} onClick={() => scrollToCatalog('bestsellers')}>
                  Cult Bestsellers
                </button>
                <button type="button" style={{ textAlign: 'left' }} onClick={() => setQuizOpen(true)}>
                  Skin &amp; Shade Quiz
                </button>
              </div>
            </div>

            <div>
              <div className="footer-heading">Client Care</div>
              <div className="footer-links">
                <span>Complimentary Shipping $75+</span>
                <span>30-Day Shade Guarantee</span>
                <span>Dermatologist Formulated</span>
                <span>Promo Codes: GLOW15 · WELCOME10</span>
              </div>
            </div>

            <div>
              <div className="footer-heading">Join the Atelier List</div>
              <p style={{ fontSize: '0.82rem', color: 'rgba(250, 247, 244, 0.72)', marginBottom: 12 }}>
                Receive early access to seasonal shade drops and skin barrier guides.
              </p>
              {newsletterJoined ? (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255,255,255,0.1)',
                    fontSize: '0.82rem',
                  }}
                >
                  Welcome to the atelier — use code <strong>WELCOME10</strong> at checkout.
                </div>
              ) : (
                <>
                  <form onSubmit={handleNewsletterSubmit} style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="email"
                      required
                      placeholder="you@domain.com"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      style={{
                        flex: 1,
                        height: 40,
                        padding: '0 14px',
                        borderRadius: 'var(--radius-pill)',
                        border: '1px solid rgba(255,255,255,0.22)',
                        background: 'rgba(255,255,255,0.08)',
                        color: '#fff',
                        fontSize: '0.84rem',
                      }}
                    />
                    <button type="submit" className="btn btn-accent btn-sm" disabled={newsletterLoading}>
                      {newsletterLoading ? '...' : 'Join'}
                    </button>
                  </form>
                  {newsletterError && (
                    <p style={{ fontSize: '0.76rem', color: 'var(--accent-rose)', marginTop: 8 }}>
                      {newsletterError}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Velvet &amp; Dew Atelier. All rights reserved.</span>
            <span>Clean Formulations · Recyclable Glass · Cruelty-Free</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      {quickViewState && (
        <ProductModal
          product={quickViewState.product}
          initialVariant={quickViewState.variant}
          onClose={() => setQuickViewState(null)}
        />
      )}

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <WishlistDrawer
        isOpen={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        onSelectProduct={(prod, variant) => setQuickViewState({ product: prod, variant })}
      />

      <CheckoutModal isOpen={checkoutOpen} onClose={() => setCheckoutOpen(false)} />

      <SkinQuizModal
        isOpen={quizOpen}
        onClose={() => setQuizOpen(false)}
        onSelectProduct={(prod, variant) => setQuickViewState({ product: prod, variant })}
      />

      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Storefront />
    </StoreProvider>
  );
}
