import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Check,
  ShieldCheck,
  Smartphone,
  CreditCard,
  Banknote,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useCart } from '../store.jsx';
import { BRAND_INFO, img, inr, PAYMENT_BADGES } from '../data.js';
import { LUX_EASE } from './MotionPrimitives.jsx';

const PAY_ICONS = {
  upi: Smartphone,
  card: CreditCard,
  cod: Banknote,
};

const STEPS = ['Address', 'Payment', 'Review', 'Confirmed'];

export default function CheckoutModal({ open, onClose }) {
  const { items, subtotal, discount, couponCode, shipping, total, dispatch, clearCoupon } = useCart();
  const [step, setStep] = useState(0);
  const [payMethod, setPayMethod] = useState('upi');
  const [err, setErr] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const resetAndClose = () => {
    if (step === 3) {
      setStep(0);
    }
    setErr('');
    onClose();
  };

  const nextFromAddress = () => {
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim() || !form.pincode.trim()) {
      setErr('Please fill name, phone, street address, city, and PIN code to preview the checkout.');
      return;
    }
    setErr('');
    setStep(1);
  };

  const placeDemoOrder = () => {
    const ref = `DEMO-${String(Date.now()).slice(-6)}`;
    setOrderRef(ref);
    setStep(3);
  };

  const finishDemo = () => {
    dispatch({ t: 'clear' });
    clearCoupon();
    setStep(0);
    setErr('');
    onClose();
  };

  const selectedMethodObj = BRAND_INFO.paymentMethods.find((m) => m.id === payMethod);

  return (
    <AnimatePresence>
      {open && (
        <div className="ov-root" role="presentation">
          <motion.div
            className="ov-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Checkout demonstration"
            className="ov-modal ov-modal--checkout"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.34, ease: LUX_EASE }}
          >
            <button type="button" className="ov-close" aria-label="Close checkout demo" onClick={resetAndClose}>
              <X size={20} strokeWidth={1.6} />
            </button>

            <div className="chk-demo-strip">
              <AlertCircle size={15} strokeWidth={1.8} />
              <span>
                <strong>DEMONSTRATION CHECKOUT</strong> — No live payment is processed, no card
                details are collected, and no real order is placed on casurina.in.
              </span>
            </div>

            <div className="chk-steps" aria-label="Checkout progress">
              {STEPS.map((label, i) => (
                <div
                  key={label}
                  className={`chk-step ${i === step ? 'is-current' : ''} ${i < step ? 'is-done' : ''}`}
                >
                  <span className="chk-step-num">{i < step ? <Check size={12} /> : i + 1}</span>
                  <span>{label}</span>
                </div>
              ))}
            </div>

            <div className="chk-grid">
              <div className="chk-main">
                <AnimatePresence mode="wait">
                  {step === 0 && (
                    <motion.div
                      key="s0"
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.28, ease: LUX_EASE }}
                      className="chk-panel"
                    >
                      <h2>Delivery Details</h2>
                      <p className="ov-note">Sample fields only — nothing is transmitted off this page.</p>
                      <div className="chk-fields">
                        <input
                          placeholder="Full name *"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                        <input
                          placeholder="Phone number *"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        />
                        <input
                          type="email"
                          placeholder="Email (optional)"
                          className="chk-span-2"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                        <input
                          placeholder="House / Flat, Street, Landmark *"
                          className="chk-span-2"
                          value={form.address}
                          onChange={(e) => setForm({ ...form, address: e.target.value })}
                        />
                        <input
                          placeholder="City *"
                          value={form.city}
                          onChange={(e) => setForm({ ...form, city: e.target.value })}
                        />
                        <input
                          placeholder="State"
                          value={form.state}
                          onChange={(e) => setForm({ ...form, state: e.target.value })}
                        />
                        <input
                          placeholder="PIN code *"
                          value={form.pincode}
                          onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                        />
                      </div>
                      {err && <p className="chk-err" role="alert">{err}</p>}
                      <div className="chk-nav">
                        <button type="button" className="btn-lux btn-lux--burgundy" onClick={nextFromAddress}>
                          <span>Continue to payment</span>
                          <ArrowRight size={15} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {step === 1 && (
                    <motion.div
                      key="s1"
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.28, ease: LUX_EASE }}
                      className="chk-panel"
                    >
                      <h2>Payment Method</h2>
                      <p className="ov-note">
                        Showing only payment methods confirmed on casurina.in/about-us/. No real
                        card number or UPI PIN is requested.
                      </p>

                      <div className="chk-methods" role="radiogroup" aria-label="Payment method">
                        {BRAND_INFO.paymentMethods.map((m) => {
                          const Icon = PAY_ICONS[m.id] || CreditCard;
                          const active = payMethod === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              className={`chk-method ${active ? 'is-active' : ''}`}
                              onClick={() => setPayMethod(m.id)}
                            >
                              <span className="chk-method-icon">
                                <Icon size={18} strokeWidth={1.6} />
                              </span>
                              <div className="chk-method-body">
                                <strong>{m.label}</strong>
                                <span>{m.note}</span>
                              </div>
                              <span className="chk-radio-dot" aria-hidden="true" />
                            </button>
                          );
                        })}
                      </div>

                      <div className="chk-badge-ref">
                        <span>Live site footer also displays:</span>
                        <img src={img(PAYMENT_BADGES)} alt="Supported payment method icons" />
                      </div>

                      <div className="chk-nav">
                        <button type="button" className="chk-back-btn" onClick={() => setStep(0)}>
                          <ArrowLeft size={14} /> Back
                        </button>
                        <button type="button" className="btn-lux btn-lux--burgundy" onClick={() => setStep(2)}>
                          <span>Review demo order</span>
                          <ArrowRight size={15} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="s2"
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.28, ease: LUX_EASE }}
                      className="chk-panel"
                    >
                      <h2>Review Order</h2>
                      <div className="chk-review-box">
                        <div>
                          <span className="chk-lbl">Deliver to</span>
                          <strong>{form.name}</strong>
                          <p>
                            {form.address}, {form.city}, {form.state} — {form.pincode}
                          </p>
                          <p>{form.phone}{form.email ? ` · ${form.email}` : ''}</p>
                        </div>
                        <div>
                          <span className="chk-lbl">Payment selection (demo)</span>
                          <strong>{selectedMethodObj?.label}</strong>
                          <p>{selectedMethodObj?.note}</p>
                        </div>
                      </div>
                      <p className="ov-note">
                        Clicking below simulates the confirmation screen only — no payment will be
                        charged and no live WooCommerce order will be created.
                      </p>
                      <div className="chk-nav">
                        <button type="button" className="chk-back-btn" onClick={() => setStep(1)}>
                          <ArrowLeft size={14} /> Back
                        </button>
                        <button type="button" className="btn-lux btn-lux--burgundy" onClick={placeDemoOrder}>
                          <span>Simulate order confirmation</span>
                          <ArrowRight size={15} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="s3"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.38, ease: LUX_EASE }}
                      className="chk-done"
                    >
                      <span className="chk-done-badge">
                        <ShieldCheck size={28} strokeWidth={1.5} />
                      </span>
                      <p className="eyebrow">Demonstration Complete</p>
                      <h2>Demo Reference {orderRef}</h2>
                      <p className="chk-done-msg">
                        <strong>No payment was processed and no real order was placed.</strong> This
                        screen demonstrates the complete checkout confirmation flow for Casurina’s
                        redesign concept.
                      </p>
                      <div className="chk-review-box">
                        <div>
                          <span className="chk-lbl">Selected method</span>
                          <strong>{selectedMethodObj?.label}</strong>
                        </div>
                        <div>
                          <span className="chk-lbl">Illustrative total</span>
                          <strong>{inr(total)}</strong>
                        </div>
                      </div>
                      <button type="button" className="btn-lux btn-lux--burgundy" onClick={finishDemo}>
                        <span>Clear demo bag &amp; return</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Persistent Order Summary Rail */}
              <aside className="chk-summary">
                <h3>Order summary ({items.reduce((s, i) => s + i.qty, 0)})</h3>
                <ul className="chk-items">
                  {items.map((item) => (
                    <li key={item.key}>
                      <img src={img(item.img)} alt="" className="chk-item-thumb" />
                      <div>
                        <strong>{item.name}</strong>
                        <span>
                          Qty {item.qty}
                          {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                          {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                        </span>
                      </div>
                      <b>{inr(item.price * item.qty)}</b>
                    </li>
                  ))}
                </ul>

                <div className="chk-totals">
                  <div className="row">
                    <span>Subtotal</span>
                    <span>{inr(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="row chk-disc">
                      <span>Demo coupon ({couponCode})</span>
                      <span>−{inr(discount)}</span>
                    </div>
                  )}
                  <div className="row">
                    <span>Pan-India Shipping</span>
                    <span>{shipping === 0 ? 'Free' : inr(shipping)}</span>
                  </div>
                  <div className="row chk-grand">
                    <span>Total (demo)</span>
                    <strong>{inr(total)}</strong>
                  </div>
                </div>
                <p className="chk-privacy-note">
                  100% discreet tamper-proof packaging · 14-day return policy (hygiene seal intact)
                </p>
              </aside>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
