import React, { useState } from 'react';
import { ArrowRight, RotateCcw, Sparkles, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';

const QUESTIONS = [
  {
    key: 'skinType',
    title: 'How does your skin feel midday?',
    options: [
      { id: 'dry', label: 'Dry or Tight', desc: 'Craves rich barrier lipids & hydration' },
      { id: 'combo', label: 'Balanced / Combination', desc: 'T-zone shine with normal cheeks' },
      { id: 'sensitive', label: 'Sensitive & Reactive', desc: 'Needs gentle, fragrance-free calm' },
      { id: 'oily', label: 'Dewy / Oily', desc: 'Prefers weightless gel & soft-focus finish' },
    ],
  },
  {
    key: 'goal',
    title: 'Choose your primary ritual focus',
    options: [
      { id: 'barrier', label: 'Barrier Repair & Bounce', desc: 'Peptides, ceramides & deep moisture' },
      { id: 'glow', label: 'Lit-from-Within Radiance', desc: 'Sheer tints, mineral SPF & luminous balm' },
      { id: 'softmatte', label: 'Blurred Soft-Focus Color', desc: 'Buildable blush, bronzer & veil powder' },
    ],
  },
  {
    key: 'finish',
    title: 'Your ideal makeup finish',
    options: [
      { id: 'bare', label: 'Bare-Skin Dew', desc: 'Sheer tint + peptide lip gloss' },
      { id: 'editorial', label: 'Polished Satin', desc: 'Flushed cheeks, lifted lashes & setting veil' },
    ],
  },
];

export default function SkinQuizModal({ isOpen, onClose, onSelectProduct }) {
  const { addToCart } = useStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});

  if (!isOpen) return null;

  const isFinished = step >= QUESTIONS.length;
  const currentQ = QUESTIONS[step];

  const getRecommendations = () => {
    const pickedIds = new Set();
    if (answers.skinType === 'dry' || answers.goal === 'barrier') {
      pickedIds.add('dewdrop-serum');
      pickedIds.add('ceramide-cream');
    } else if (answers.skinType === 'sensitive') {
      pickedIds.add('rosewater-cleanser');
      pickedIds.add('dewdrop-serum');
    } else {
      pickedIds.add('sunlit-spf');
      pickedIds.add('enzyme-mask');
    }

    if (answers.finish === 'bare' || answers.goal === 'glow') {
      pickedIds.add('velvet-skin-tint');
      pickedIds.add('peptide-lip-oil');
    } else {
      pickedIds.add('satin-liquid-blush');
      pickedIds.add('mineral-setting-veil');
    }

    return PRODUCTS.filter((p) => pickedIds.has(p.id)).slice(0, 3);
  };

  const handleChoose = (optionId) => {
    setAnswers((prev) => ({ ...prev, [currentQ.key]: optionId }));
    setStep((s) => s + 1);
  };

  const handleReset = () => {
    setAnswers({});
    setStep(0);
  };

  const recommendations = isFinished ? getRecommendations() : [];

  return (
    <div className="backdrop center" role="dialog" aria-modal="true" aria-label="Skin and Shade Quiz" onClick={onClose}>
      <div className="modal-card narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 600, fontSize: '0.88rem' }}>
            <Sparkles size={16} color="var(--accent-rose)" /> Custom Ritual Finder
          </span>
          <button type="button" className="icon-btn" aria-label="Close quiz" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: 26 }}>
          {!isFinished ? (
            <div>
              <div
                style={{
                  fontSize: '0.74rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.14em',
                  color: 'var(--accent-rose)',
                  fontWeight: 700,
                }}
              >
                Step {step + 1} of {QUESTIONS.length}
              </div>
              <h3 className="font-serif" style={{ fontSize: '1.9rem', margin: '8px 0 18px' }}>
                {currentQ.title}
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {currentQ.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChoose(opt.id)}
                    style={{
                      textAlign: 'left',
                      padding: '14px 18px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-strong)',
                      background: 'var(--bg-card)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{opt.label}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        {opt.desc}
                      </div>
                    </div>
                    <ArrowRight size={16} color="var(--text-muted)" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <span
                style={{
                  fontSize: '0.74rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.14em',
                  color: 'var(--accent-sage)',
                  fontWeight: 700,
                }}
              >
                Your Curated 3-Step Routine
              </span>
              <h3 className="font-serif" style={{ fontSize: '1.9rem', margin: '6px 0 16px' }}>
                Formulated for your skin &amp; finish
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
                {recommendations.map((prod) => (
                  <div
                    key={prod.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-card)',
                    }}
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      style={{ width: 62, height: 68, borderRadius: 10, objectFit: 'cover', cursor: 'pointer' }}
                      onClick={() => {
                        onClose();
                        onSelectProduct(prod, prod.variants[0]);
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{prod.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {prod.tagline}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem', marginTop: 4 }}>
                        ${prod.price}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => addToCart(prod, prod.variants[0], 1)}
                    >
                      Add
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    recommendations.forEach((p) => addToCart(p, p.variants[0], 1));
                    onClose();
                  }}
                >
                  Add Full Routine to Bag
                </button>
                <button type="button" className="btn btn-outline" onClick={handleReset}>
                  <RotateCcw size={15} /> Retake
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
