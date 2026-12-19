import { memo, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Eye, Check, ShoppingBag } from 'lucide-react';
import { useCart } from '../store.jsx';
import { cutUrl, img, inr, discountPct, getPalette } from '../data.js';
import { LUX_EASE } from './MotionPrimitives.jsx';

function ProductCard({
  p,
  onQuick,
  activeId,
  onToggleActive,
  index = 0,
  surface = 'ivory',
}) {
  const { addItem, toggleWish, isWished } = useCart();
  const [added, setAdded] = useState(false);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const palette = getPalette(p.id);
  const gallery = p.gallery?.length ? p.gallery : p.img ? [p.img] : [];
  const activeSrcRaw = gallery[galleryIdx] || p.img;
  const cut = galleryIdx === 0 ? cutUrl(p.img) : cutUrl(activeSrcRaw);
  const photoUrl = img(activeSrcRaw);
  const wished = isWished(p.id);
  const pct = discountPct(p.price, p.was);
  const isActive = activeId === p.id;

  const handleStageClick = (e) => {
    if (e.target.closest('button')) return;
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (isTouch && onToggleActive) {
      onToggleActive(isActive ? null : p.id);
    } else if (onQuick) {
      onQuick(p);
    }
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    addItem(p);
    setAdded(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1450);
  };

  const handleWish = (e) => {
    e.stopPropagation();
    toggleWish(p);
  };

  const handleQuick = (e) => {
    e.stopPropagation();
    if (onQuick) onQuick(p);
  };

  return (
    <motion.article
      className={`pcard ${isActive ? 'is-active' : ''} ${cut ? 'pcard--cut' : 'pcard--photo'} pcard--${surface}`}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.72, delay: Math.min(index, 5) * 0.06, ease: LUX_EASE }}
      style={{ '--pcard-accent': palette.accent }}
    >
      {/* Reserved visual stage: strictly contains Layer 1 (fixed bg) & Layer 2 (pop-out image clipped at bottom edge) */}
      <div className="pcard-stage" onClick={handleStageClick}>
        {/* LAYER 1: Fixed clipped background container */}
        <div className="pcard-bg" style={{ background: palette.bg }} aria-hidden="true">
          <div className="pcard-bg-sheen" />
          <div className="pcard-arch" />
          <div className="pcard-halo" style={{ background: `radial-gradient(circle, ${palette.halo} 0%, transparent 70%)` }} />
          <div className="pcard-floor-shadow" />
        </div>

        {/* LAYER 2: Product image — pops upward out of Layer 1 while hard-clipped at bottom: 0 */}
        <div className="pcard-media">
          <AnimatePresence mode="wait" initial={false}>
            {cut ? (
              <motion.img
                key={`cut-${galleryIdx}`}
                src={cut}
                alt={p.name}
                className="pcard-img pcard-img--cut"
                loading="lazy"
                decoding="async"
                draggable="false"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: LUX_EASE }}
              />
            ) : photoUrl ? (
              <motion.img
                key={`photo-${galleryIdx}`}
                src={photoUrl}
                alt={p.name}
                className="pcard-img pcard-img--photo"
                loading="lazy"
                decoding="async"
                draggable="false"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: LUX_EASE }}
              />
            ) : (
              <div key="ph" className="pcard-placeholder">
                <span>Photo pending</span>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Floating badges & action controls confined to upper stage */}
        <div className="pcard-top-controls">
          <div className="pcard-badges">
            {pct > 0 && <span className="pcard-badge pcard-badge--sale">−{pct}%</span>}
            {p.tag && <span className="pcard-badge pcard-badge--new">{p.tag}</span>}
          </div>

          <motion.button
            type="button"
            className={`pcard-wish ${wished ? 'is-wished' : ''}`}
            aria-label={wished ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`}
            aria-pressed={wished}
            onClick={handleWish}
            whileTap={{ scale: 0.84 }}
          >
            <motion.span
              key={wished ? 'on' : 'off'}
              initial={{ scale: wished ? 0.65 : 1 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 460, damping: 18 }}
              style={{ display: 'grid', placeItems: 'center' }}
            >
              <Heart size={15} fill={wished ? 'currentColor' : 'none'} strokeWidth={1.7} />
            </motion.span>
          </motion.button>
        </div>

        <button
          type="button"
          className="pcard-quick"
          onClick={handleQuick}
          aria-label={`Quick view ${p.name}`}
        >
          <Eye size={14} strokeWidth={1.7} />
          <span>Quick view</span>
        </button>

        {gallery.length > 1 && (
          <div className="pcard-dots" role="tablist" aria-label={`Gallery views for ${p.name}`}>
            {gallery.slice(0, 4).map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === galleryIdx}
                aria-label={`View image ${i + 1} of ${p.name}`}
                className={`pcard-dot ${i === galleryIdx ? 'is-on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setGalleryIdx(i);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* LAYER 3: Dedicated info area strictly below .pcard-stage in flex normal flow */}
      <div className="pcard-info">
        <div className="pcard-meta-row">
          <span className="pcard-cat">
            {p.categories?.includes('sports-wear') ? 'Sports Bra' : p.type}
            {p.colors?.length > 1 ? ` · ${p.colors.length} colours` : ''}
          </span>
          {gallery.length > 1 && <span className="pcard-views">{gallery.length} views</span>}
        </div>
        <h3 className="pcard-title">
          <button type="button" className="pcard-title-btn" onClick={handleQuick}>
            {p.name}
          </button>
        </h3>
        <div className="pcard-price-row">
          <span className="pcard-price">{inr(p.price)}</span>
          {p.was && <s className="pcard-was">{inr(p.was)}</s>}
        </div>
        <motion.button
          type="button"
          className={`pcard-add ${added ? 'is-added' : ''}`}
          onClick={handleAdd}
          whileTap={{ scale: 0.985 }}
          aria-live="polite"
        >
          <AnimatePresence mode="wait" initial={false}>
            {added ? (
              <motion.span
                key="ok"
                className="pcard-add-inner"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <Check size={15} strokeWidth={2.2} />
                Added to bag
              </motion.span>
            ) : (
              <motion.span
                key="add"
                className="pcard-add-inner"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <ShoppingBag size={14} strokeWidth={1.7} />
                Add to bag
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </motion.article>
  );
}

export default memo(ProductCard);
