import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Lock, Truck, X } from 'lucide-react';
import { submitOrder } from '../api/client';
import { useStore } from '../context/StoreContext';

export default function CheckoutModal({ isOpen, onClose }) {
  const { cart, totals, promoCode, clearCart } = useStore();
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [orderComplete, setOrderComplete] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    address: '',
    city: '',
    postal: '',
    cardNumber: '',
    expiry: '',
    cvc: '',
  });

  if (!isOpen) return null;

  const shippingCost =
    shippingMethod === 'express' ? 14 : totals.qualifiesForFreeShipping ? 0 : 6;
  const grandTotal = totals.discountedSubtotal + shippingCost;

  const handleField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (error) setError('');
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.address.trim() || !form.city.trim()) {
      setError('Please complete your name, email, and delivery address.');
      return;
    }
    if (form.cardNumber.replace(/\s+/g, '').length < 12) {
      setError('Please enter a valid 16-digit demo card number.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const order = await submitOrder({
        customer: {
          fullName: form.fullName,
          email: form.email,
          address: form.address,
          city: form.city,
          postal: form.postal,
        },
        shippingMethod,
        promoCode,
        items: cart.map(({ productId, variantId, quantity }) => ({
          productId,
          variantId,
          quantity,
        })),
      });
      if (order?.persisted === false) {
        setError('Order was not saved to the database. Please check DATABASE_URL.');
        return;
      }
      setOrderComplete(order);
      clearCart();
    } catch (err) {
      setError(err.message || 'Could not place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDone = () => {
    setOrderComplete(null);
    onClose();
  };

  return (
    <div className="backdrop center" role="dialog" aria-modal="true" aria-label="Checkout" onClick={handleDone}>
      <div className="modal-card narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="drawer-title">
            {orderComplete ? 'Order Confirmed' : 'Atelier Checkout'}
          </h2>
          <button type="button" className="icon-btn" aria-label="Close checkout" onClick={handleDone}>
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: 24 }}>
          {orderComplete ? (
            <div style={{ textAlign: 'center', padding: '18px 10px' }}>
              <CheckCircle2
                size={52}
                color="var(--accent-sage)"
                style={{ margin: '0 auto 14px' }}
              />
              <p
                style={{
                  fontSize: '0.76rem',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: 'var(--accent-rose)',
                  fontWeight: 700,
                }}
              >
                Order #{orderComplete.orderId}
              </p>
              <h3 className="font-serif" style={{ fontSize: '2rem', margin: '8px 0 10px' }}>
                Thank you, {orderComplete.name}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '44ch', margin: '0 auto 20px' }}>
                Your {orderComplete.itemCount} Velvet &amp; Dew essentials are being prepared. A
                confirmation has been queued for <strong>{orderComplete.email}</strong>.
              </p>

              <div
                style={{
                  background: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-md)',
                  padding: 16,
                  display: 'flex',
                  justifyContent: 'space-around',
                  marginBottom: 22,
                  fontSize: '0.86rem',
                }}
              >
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem' }}>Total Paid</div>
                  <strong>${orderComplete.total}</strong>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem' }}>Estimated Delivery</div>
                  <strong>{orderComplete.eta}</strong>
                </div>
              </div>

              <button type="button" className="btn btn-primary" onClick={handleDone}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div
                style={{
                  background: 'var(--bg-surface)',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.88rem',
                }}
              >
                <span>
                  {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'} in your ritual
                </span>
                <strong>Total: ${grandTotal}</strong>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="co-name">Full Name</label>
                  <input
                    id="co-name"
                    className="form-input"
                    placeholder="Aria Sharma"
                    value={form.fullName}
                    onChange={handleField('fullName')}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="co-email">Email</label>
                  <input
                    id="co-email"
                    type="email"
                    className="form-input"
                    placeholder="aria@example.com"
                    value={form.email}
                    onChange={handleField('email')}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label" htmlFor="co-address">Street Address</label>
                  <input
                    id="co-address"
                    className="form-input"
                    placeholder="420 Mercer Street, Apt 4B"
                    value={form.address}
                    onChange={handleField('address')}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="co-city">City</label>
                  <input
                    id="co-city"
                    className="form-input"
                    placeholder="New York"
                    value={form.city}
                    onChange={handleField('city')}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="co-postal">Postal Code</label>
                  <input
                    id="co-postal"
                    className="form-input"
                    placeholder="10013"
                    value={form.postal}
                    onChange={handleField('postal')}
                  />
                </div>
              </div>

              <div>
                <div className="form-label" style={{ marginBottom: 8 }}>Delivery Speed</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => setShippingMethod('standard')}
                    style={{
                      textAlign: 'left',
                      padding: 12,
                      borderRadius: 'var(--radius-sm)',
                      border: `1.5px solid ${
                        shippingMethod === 'standard' ? 'var(--text-primary)' : 'var(--border-subtle)'
                      }`,
                      background: 'var(--bg-card)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '0.84rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Truck size={14} /> Standard
                      </span>
                      <span>{totals.qualifiesForFreeShipping ? 'Free' : '$6'}</span>
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 3 }}>
                      4–6 business days
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShippingMethod('express')}
                    style={{
                      textAlign: 'left',
                      padding: 12,
                      borderRadius: 'var(--radius-sm)',
                      border: `1.5px solid ${
                        shippingMethod === 'express' ? 'var(--text-primary)' : 'var(--border-subtle)'
                      }`,
                      background: 'var(--bg-card)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '0.84rem' }}>
                      <span>Express Air</span>
                      <span>$14</span>
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 3 }}>
                      2 business days
                    </div>
                  </button>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field full">
                  <label className="form-label" htmlFor="co-card" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <CreditCard size={14} /> Payment Card (Demo Checkout)
                  </label>
                  <input
                    id="co-card"
                    className="form-input"
                    placeholder="4242 4242 4242 4242"
                    value={form.cardNumber}
                    onChange={handleField('cardNumber')}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="co-exp">Expiry</label>
                  <input
                    id="co-exp"
                    className="form-input"
                    placeholder="08/29"
                    value={form.expiry}
                    onChange={handleField('expiry')}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="co-cvc">CVC</label>
                  <input
                    id="co-cvc"
                    className="form-input"
                    placeholder="424"
                    value={form.cvc}
                    onChange={handleField('cvc')}
                  />
                </div>
              </div>

              {error && (
                <p style={{ fontSize: '0.82rem', color: 'var(--accent-rose)', fontWeight: 500 }}>
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={cart.length === 0 || submitting}
              >
                <Lock size={15} /> {submitting ? 'Placing Order...' : `Complete Order · $${grandTotal}`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
