import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Heart, User, ShoppingBag, Menu, X, ArrowUpRight } from 'lucide-react';
import { useCart } from '../store.jsx';
import { img, LOGO, SITE } from '../data.js';
import { LUX_EASE } from './MotionPrimitives.jsx';

const NAV_LINKS = [
  ['Collections', 'collections'],
  ['Best For You', 'best-for-you'],
  ['Shape Up', 'shape-up'],
  ['Best Sellers', 'best'],
  ['Get the Look', 'get-the-look'],
  ['Shop All', 'discover'],
];

export default function Header({ onSearch, onWishlist, onAuth, onBag, onNavigate }) {
  const { count, wishCount } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bagPulse, setBagPulse] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (count === 0) return;
    setBagPulse(true);
    const t = setTimeout(() => setBagPulse(false), 450);
    return () => clearTimeout(t);
  }, [count]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const go = (id) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <div className="announce">
        <span>Loved by 1 Million+ Happy Customers</span>
        <span className="announce-sep" aria-hidden="true">·</span>
        <span className="announce-extra">Free Pan-India Shipping · 25% off this week · 20% off matching sets</span>
      </div>

      <motion.header
        className={`site-header ${scrolled ? 'is-scrolled' : ''}`}
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.75, delay: 0.15, ease: LUX_EASE }}
      >
        <div className="header-inner">
          <button
            type="button"
            className="icon-btn m-only"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={21} strokeWidth={1.6} /> : <Menu size={21} strokeWidth={1.6} />}
          </button>

          <a
            className="brand-logo"
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Casurina home"
          >
            <img src={img(LOGO)} alt="Casurina Lingerie" />
          </a>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {NAV_LINKS.map(([label, id]) => (
              <button key={id} type="button" className="nav-link" onClick={() => go(id)}>
                <span>{label}</span>
                <i className="nav-underline" aria-hidden="true" />
              </button>
            ))}
          </nav>

          <div className="header-tools">
            <button type="button" className="icon-btn" aria-label="Search products" onClick={onSearch}>
              <Search size={19} strokeWidth={1.6} />
            </button>

            <button
              type="button"
              className="icon-btn count-btn"
              aria-label={`Wishlist, ${wishCount} saved items`}
              onClick={onWishlist}
            >
              <Heart size={19} strokeWidth={1.6} />
              <AnimatePresence>
                {wishCount > 0 && (
                  <motion.span
                    key={wishCount}
                    className="tool-count"
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  >
                    {wishCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button type="button" className="icon-btn hide-xs" aria-label="Account" onClick={onAuth}>
              <User size={19} strokeWidth={1.6} />
            </button>

            <motion.button
              type="button"
              className="icon-btn count-btn"
              aria-label={`Shopping bag, ${count} items`}
              onClick={onBag}
              animate={bagPulse ? { scale: [1, 1.18, 1] } : { scale: 1 }}
              transition={{ duration: 0.38, ease: LUX_EASE }}
            >
              <ShoppingBag size={19} strokeWidth={1.6} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    className="tool-count tool-count--burgundy"
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Cinematic mobile slide menu */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              className="menu-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setMenuOpen(false)}
            />
            <motion.aside
              className="mobile-drawer"
              role="dialog"
              aria-label="Mobile navigation"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.48, ease: LUX_EASE }}
            >
              <div className="mobile-drawer-head">
                <img src={img(LOGO)} alt="Casurina" />
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Close navigation"
                  onClick={() => setMenuOpen(false)}
                >
                  <X size={22} strokeWidth={1.6} />
                </button>
              </div>

              <div className="mobile-drawer-links">
                {NAV_LINKS.map(([label, id], i) => (
                  <motion.button
                    key={id}
                    type="button"
                    className="mobile-link"
                    onClick={() => go(id)}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.055, duration: 0.45, ease: LUX_EASE }}
                  >
                    <span className="mobile-link-idx">0{i + 1}</span>
                    <span>{label}</span>
                  </motion.button>
                ))}
              </div>

              <div className="mobile-drawer-foot">
                <button
                  type="button"
                  className="mobile-util"
                  onClick={() => {
                    setMenuOpen(false);
                    onAuth();
                  }}
                >
                  <User size={16} /> Account
                </button>
                <a className="mobile-util" href={SITE} target="_blank" rel="noreferrer">
                  casurina.in <ArrowUpRight size={15} />
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
