import { lazy, Suspense, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Minus,
  Plus,
  Search,
  Heart,
  ShoppingBag,
  Trash2,
  Check,
  Tag,
  ArrowRight,
  ArrowUpRight,
  Box,
  Images,
} from 'lucide-react';
import { useCart } from '../store.jsx';
import { cutUrl, img, inr, discountPct, products, PAYMENT_BADGES } from '../data.js';
import { LUX_EASE } from './MotionPrimitives.jsx';

const ProductViewer3D = lazy(() => import('./ProductViewer3D.jsx'));

export const ProductThumb = ({ p, className = '' }) =>
  p?.img ? (
    <img className={className} src={img(p.img)} alt={p.name} loading="lazy" />
  ) : (
    <div className={`ph-tile ${className}`}>
      <span>Photo pending</span>
    </div>
  );

function OverlayShell({ open, onClose, side = false, label, className = '', children }) {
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

  return (
    <AnimatePresence>
      {open && (
        <div className="ov-root" role="presentation">
          <motion.div
            className="ov-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className={`${side ? 'ov-drawer' : 'ov-modal'} ${className}`}
            initial={side ? { x: '100%' } : { opacity: 0, y: 24, scale: 0.97 }}
            animate={side ? { x: 0 } : { opacity: 1, y: 0, scale: 1 }}
            exit={side ? { x: '100%' } : { opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: side ? 0.42 : 0.34, ease: LUX_EASE }}
          >
            <button type="button" className="ov-close" aria-label={`Close ${label}`} onClick={onClose}>
              <X size={20} strokeWidth={1.6} />
            </button>
            {children}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export function CartDrawer({ open, onClose, onShop, onCheckout }) {
  const { items, dispatch, subtotal, couponCode, coupon, discount, shipping, total, count, applyCoupon } = useCart();
  const [codeInput, setCodeInput] = useState(couponCode || '');
  const [couponMsg, setCouponMsg] = useState('');
  const [couponOk, setCouponOk] = useState(true);

  useEffect(() => {
    setCodeInput(couponCode || '');
  }, [couponCode]);

  const handleApply = (e) => {
    e.preventDefault();
    const res = applyCoupon(codeInput);
    setCouponOk(res.ok);
    setCouponMsg(res.msg);
  };

  return (
    <OverlayShell open={open} onClose={onClose} side label="Shopping bag">
      <div className="ov-head">
        <h2>Your bag</h2>
        <span className="ov-count">{count} {count === 1 ? 'piece' : 'pieces'}</span>
      </div>

      {!items.length ? (
        <div className="ov-empty">
          <span className="ov-empty-icon" aria-hidden="true">
            <ShoppingBag size={28} strokeWidth={1.3} />
          </span>
          <h3>Your bag is empty</h3>
          <p>Explore all {products.length} authentic Casurina cotton bras, panties, and sets.</p>
          <button
            type="button"
            className="btn-lux btn-lux--burgundy"
            onClick={() => {
              onClose();
              if (onShop) onShop();
            }}
          >
            <span>Browse collection</span>
          </button>
        </div>
      ) : (
        <>
          <ul className="ov-lines">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <motion.li
                  key={item.key}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.32, ease: LUX_EASE }}
                  className="ov-line"
                >
                  <div className="ov-thumb-wrap">
                    <ProductThumb p={item} className="ov-thumb" />
                  </div>
                  <div className="ov-line-body">
                    <span className="ov-line-cat">
                      {item.type}
                      {item.selectedSize ? ` · Size ${item.selectedSize}` : ''}
                      {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                    </span>
                    <strong>{item.name}</strong>
                    <p className="ov-line-price">{inr(item.price * item.qty)}</p>
                    <div className="ov-line-actions">
                      <div className="qty-ctrl">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => dispatch({ t: 'qty', key: item.key, d: -1 })}
                        >
                          <Minus size={13} />
                        </button>
                        <motion.span
                          key={item.qty}
                          initial={{ scale: 1.25 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.2 }}
                        >
                          {item.qty}
                        </motion.span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => dispatch({ t: 'qty', key: item.key, d: 1 })}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="ov-remove"
                        onClick={() => dispatch({ t: 'del', key: item.key })}
                      >
                        <Trash2 size={14} strokeWidth={1.6} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <div className="ov-foot">
            <form className="ov-coupon" onSubmit={handleApply}>
              <div className="ov-coupon-field">
                <Tag size={14} strokeWidth={1.6} />
                <input
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Demo code: CASURINA15 / MATCH20"
                  aria-label="Coupon code"
                />
                <button type="submit">Apply</button>
              </div>
              {couponMsg && (
                <p className={`ov-coupon-msg ${couponOk ? 'is-ok' : 'is-err'}`}>{couponMsg}</p>
              )}
            </form>

            <div className="ov-totals">
              <div className="ov-subtotal-row">
                <span>Subtotal</span>
                <span>{inr(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="ov-subtotal-row ov-disc">
                  <span>{couponCode} ({coupon?.pct}% off)</span>
                  <span>−{inr(discount)}</span>
                </div>
              )}
              <div className="ov-subtotal-row">
                <span>Pan-India Shipping</span>
                <span>{shipping === 0 ? 'Free' : inr(shipping)}</span>
              </div>
              <div className="ov-subtotal">
                <span>Total (demo)</span>
                <strong>{inr(total)}</strong>
              </div>
            </div>

            <button
              type="button"
              className="btn-lux btn-lux--burgundy"
              onClick={() => {
                onClose();
                if (onCheckout) onCheckout();
              }}
            >
              <span>Proceed to demo checkout</span>
              <ArrowRight size={15} />
            </button>

            <div className="ov-pay-strip">
              <img src={img(PAYMENT_BADGES)} alt="Payment methods shown on casurina.in" />
              <p className="ov-note">
                Demo checkout — UPI, Cards &amp; COD flow preview only. No live payments.
              </p>
            </div>
          </div>
        </>
      )}
    </OverlayShell>
  );
}

export function WishlistDrawer({ open, onClose, onQuick }) {
  const { wishlist, toggleWish, addItem } = useCart();
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <OverlayShell open={open} onClose={onClose} side label="Wishlist">
      <div className="ov-head">
        <h2>Wishlist</h2>
        <span className="ov-count">{saved.length} saved</span>
      </div>

      {!saved.length ? (
        <div className="ov-empty">
          <span className="ov-empty-icon" aria-hidden="true">
            <Heart size={28} strokeWidth={1.3} />
          </span>
          <h3>Nothing saved yet</h3>
          <p>Tap the heart icon on any silhouette to save your favorites for later.</p>
        </div>
      ) : (
        <ul className="ov-lines">
          <AnimatePresence initial={false}>
            {saved.map((p) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.3, ease: LUX_EASE }}
                className="ov-line"
              >
                <div className="ov-thumb-wrap">
                  <ProductThumb p={p} className="ov-thumb" />
                </div>
                <div className="ov-line-body">
                  <span className="ov-line-cat">{p.type}</span>
                  <button
                    type="button"
                    className="ov-line-link"
                    onClick={() => {
                      onClose();
                      onQuick(p);
                    }}
                  >
                    {p.name}
                  </button>
                  <p className="ov-line-price">{inr(p.price)}</p>
                  <div className="ov-line-actions">
                    <button type="button" className="ov-mini-add" onClick={() => addItem(p)}>
                      <ShoppingBag size={13} /> Add to bag
                    </button>
                    <button type="button" className="ov-remove" onClick={() => toggleWish(p)}>
                      Remove
                    </button>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </OverlayShell>
  );
}

export function QuickView({ p, onClose, onAdded }) {
  const { addItem, toggleWish, isWished } = useCart();
  const [qty, setQty] = useState(1);
  const [activeIdx, setActiveIdx] = useState(0);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [viewMode, setViewMode] = useState('gallery');

  useEffect(() => {
    setQty(1);
    setActiveIdx(0);
    setViewMode('gallery');
    setSize(p?.sizes?.[0] || '');
    setColor(p?.colors?.[0] || '');
  }, [p]);

  const gallery = p?.gallery?.length ? p.gallery : p?.img ? [p.img] : [];
  const activeRaw = gallery[activeIdx] || p?.img;
  const activeUrl = activeRaw ? img(activeRaw) : null;
  const activeCut = activeIdx === 0 ? cutUrl(p?.img) : cutUrl(activeRaw);
  const pct = p ? discountPct(p.price, p.was) : 0;
  const wished = p ? isWished(p.id) : false;

  return (
    <OverlayShell open={!!p} onClose={onClose} label="Quick view" className="ov-modal--qv">
      {p && (
        <div className="qv-layout">
          <div className="qv-gallery">
            <div className="qv-mode-toggle" role="tablist" aria-label="View mode">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'gallery'}
                className={viewMode === 'gallery' ? 'is-active' : ''}
                onClick={() => setViewMode('gallery')}
              >
                <Images size={13} strokeWidth={1.7} />
                <span>Studio Photos</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === '3d'}
                className={viewMode === '3d' ? 'is-active' : ''}
                onClick={() => setViewMode('3d')}
              >
                <Box size={13} strokeWidth={1.7} />
                <span>3D Stage</span>
              </button>
            </div>

            <div className="qv-stage">
              {viewMode === '3d' ? (
                <Suspense
                  fallback={
                    <div className="pv3d-loading">
                      <span>Loading interactive 3D stage…</span>
                    </div>
                  }
                >
                  <ProductViewer3D
                    product={p}
                    imageUrl={activeCut || activeUrl}
                    isCutout={Boolean(activeCut)}
                  />
                </Suspense>
              ) : (
                <AnimatePresence mode="wait">
                  {activeUrl ? (
                    <motion.img
                      key={activeUrl}
                      src={activeUrl}
                      alt={`${p.name} view ${activeIdx + 1}`}
                      className="qv-main-img"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.02 }}
                      transition={{ duration: 0.3, ease: LUX_EASE }}
                    />
                  ) : (
                    <div key="empty" className="ph-tile qv-main-img">
                      <span>Photo pending</span>
                    </div>
                  )}
                </AnimatePresence>
              )}
              {pct > 0 && <span className="pcard-badge pcard-badge--sale qv-badge">−{pct}%</span>}
            </div>

            {gallery.length > 1 && (
              <div className="qv-thumbs" role="tablist" aria-label="Product angles">
                {gallery.map((g, i) => (
                  <button
                    key={g}
                    type="button"
                    role="tab"
                    aria-selected={i === activeIdx}
                    className={`qv-thumb-btn ${i === activeIdx ? 'is-active' : ''}`}
                    onClick={() => setActiveIdx(i)}
                    aria-label={`View angle ${i + 1}`}
                  >
                    <img src={img(g)} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="qv-details">
            <p className="eyebrow">
              <span className="eyebrow-rule" aria-hidden="true" />
              {p.categories?.includes('sports-wear') ? 'Sports Wear' : p.type}
              {p.inStock ? ' · In stock' : ' · Out of stock'}
            </p>
            <h2>{p.name}</h2>
            <div className="qv-price-row">
              <span className="qv-price">{inr(p.price)}</span>
              {p.was && <s className="qv-was">{inr(p.was)}</s>}
              {pct > 0 && <span className="qv-save">Save {pct}%</span>}
            </div>

            <p className="qv-copy">
              {p.description ||
                'Soft, breathable cotton intimate wear from Casurina designed for gentle, everyday comfort and poised support.'}
            </p>

            {/* Real WooCommerce Size selector */}
            {p.sizes?.length > 0 && (
              <div className="qv-opt-group">
                <span className="qv-opt-lbl">Size <strong>{size}</strong></span>
                <div className="qv-opt-chips">
                  {p.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`qv-chip ${s === size ? 'is-on' : ''}`}
                      onClick={() => setSize(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Real WooCommerce Color selector */}
            {p.colors?.length > 0 && (
              <div className="qv-opt-group">
                <span className="qv-opt-lbl">Colour attribute <strong>{color}</strong></span>
                <div className="qv-opt-chips">
                  {p.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`qv-chip ${c === color ? 'is-on' : ''}`}
                      onClick={() => setColor(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="qv-controls">
              <div className="qty-ctrl qty-ctrl--lg">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((n) => Math.max(1, n - 1))}
                >
                  <Minus size={15} />
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((n) => n + 1)}
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                className={`qv-wish-btn ${wished ? 'is-wished' : ''}`}
                aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                onClick={() => toggleWish(p)}
              >
                <Heart size={18} fill={wished ? 'currentColor' : 'none'} strokeWidth={1.6} />
              </button>
            </div>

            <button
              type="button"
              className="btn-lux btn-lux--burgundy qv-add-btn"
              onClick={() => {
                addItem(p, qty, { size, color });
                onClose();
                if (onAdded) onAdded();
              }}
            >
              <ShoppingBag size={16} strokeWidth={1.7} />
              <span>Add to bag — {inr(p.price * qty)}</span>
            </button>

            <div className="qv-meta-foot">
              <span>{gallery.length} gallery photo{gallery.length === 1 ? '' : 's'} synced locally</span>
              {p.url && (
                <a href={p.url} target="_blank" rel="noreferrer" className="qv-live-link">
                  View on casurina.in <ArrowUpRight size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </OverlayShell>
  );
}

export function SearchOverlay({ open, onClose, onPick }) {
  const [query, setQuery] = useState('');
  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.type.toLowerCase().includes(trimmed) ||
          (p.categories || []).join(' ').toLowerCase().includes(trimmed) ||
          (p.edition || '').toLowerCase().includes(trimmed)
      )
    : products.slice(0, 6);

  return (
    <OverlayShell open={open} onClose={onClose} label="Search" className="ov-modal--search">
      <div className="ov-head">
        <h2>Search Casurina</h2>
        <span className="ov-count">{products.length} products</span>
      </div>
      <div className="search-field">
        <Search size={18} strokeWidth={1.6} />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search sports bra, floral set, panty, burgundy, champagne…"
          aria-label="Search products"
        />
        {query && (
          <button type="button" className="search-clear" onClick={() => setQuery('')}>
            Clear
          </button>
        )}
      </div>
      <p className="search-label">{trimmed ? `${matches.length} results` : 'Suggested silhouettes'}</p>
      <ul className="search-results">
        {matches.slice(0, 10).map((p) => (
          <li key={p.id}>
            <button
              type="button"
              className="search-hit"
              onClick={() => {
                onClose();
                onPick(p);
              }}
            >
              <div className="search-thumb">
                <ProductThumb p={p} className="ov-thumb" />
              </div>
              <div className="search-hit-body">
                <span>{p.type}</span>
                <strong>{p.name}</strong>
                <b>{inr(p.price)}</b>
              </div>
            </button>
          </li>
        ))}
      </ul>
      {trimmed && !matches.length && (
        <p className="ov-note">No matches found in the demo catalogue.</p>
      )}
    </OverlayShell>
  );
}

export function AuthModal({ open, onClose }) {
  const [mode, setMode] = useState('in');
  const [done, setDone] = useState(false);

  return (
    <OverlayShell
      open={open}
      onClose={() => {
        setDone(false);
        onClose();
      }}
      label="Account"
      className="ov-modal--auth"
    >
      <p className="eyebrow">
        <span className="eyebrow-rule" aria-hidden="true" />
        Casurina Member
      </p>
      <h2 style={{ marginBottom: '1rem' }}>
        {mode === 'in' ? 'Sign in' : 'Create account'}
      </h2>
      {done ? (
        <p className="ov-note" style={{ fontSize: '0.96rem' }}>
          Demo preview only — nothing was submitted. Live authentication connects to the
          Casurina WordPress / WooCommerce account system.
        </p>
      ) : (
        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault();
            setDone(true);
          }}
        >
          {mode === 'up' && <input placeholder="Full name" aria-label="Full name" />}
          <input type="email" placeholder="Email address" aria-label="Email address" required />
          <input type="password" placeholder="Password" aria-label="Password" required />
          <button type="submit" className="btn-lux btn-lux--burgundy">
            <span>{mode === 'in' ? 'Sign in' : 'Create account'}</span>
          </button>
          <button
            type="button"
            className="auth-switch"
            onClick={() => setMode(mode === 'in' ? 'up' : 'in')}
          >
            {mode === 'in' ? 'New here? Create an account' : 'Already registered? Sign in'}
          </button>
        </form>
      )}
    </OverlayShell>
  );
}

export function Toast() {
  const { toast } = useCart();
  return (
    <div className="toast-host" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="lux-toast"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.3, ease: LUX_EASE }}
          >
            <Check size={14} strokeWidth={2.2} />
            <span>{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
