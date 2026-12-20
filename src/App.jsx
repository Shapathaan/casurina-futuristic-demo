import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { CartProvider } from './store.jsx';
import { products, LOGO, img } from './data.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Showcase from './components/Showcase.jsx';
import ProductCard from './components/ProductCard.jsx';
import CustomCursor from './components/CustomCursor.jsx';
import {
  BestForBestYou,
  ShapeUpCampaign,
  CustomerReviews,
  GetTheLook,
  InstagramReels,
  FaqSection,
} from './components/CampaignSections.jsx';
import { OurStory, ExclusiveDeals, TrustStrip, Newsletter, Footer } from './components/Editorial.jsx';
import { CartDrawer, WishlistDrawer, QuickView, SearchOverlay, AuthModal, Toast } from './components/Overlays.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import { LUX_EASE, MarqueeBand, SectionHeader } from './components/MotionPrimitives.jsx';

const MARQUEE_ITEMS = [
  'COMFORT-FIRST COTTON',
  'WIRE-FREE SUPPORT',
  'MATCHING SETS',
  'FREE PAN-INDIA SHIPPING',
  '100% DISCREET PACKAGING',
  '14-DAY EASY RETURNS',
];

function TrendingRail({ items, onQuick, activeId, onToggleActive }) {
  const railRef = useRef(null);

  const nudge = (dir) => {
    if (!railRef.current) return;
    const step = Math.min(railRef.current.clientWidth * 0.72, 360);
    railRef.current.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <section id="trending" className="sec new-sec">
      <SectionHeader
        eyebrow="Trending This Week"
        title="New & most wanted"
        sub="The exact 8 trending releases currently spotlighted on casurina.in."
        action={
          <div className="rail-controls" aria-label="Scroll trending releases">
            <button type="button" className="rail-btn" aria-label="Scroll left" onClick={() => nudge(-1)}>
              <ChevronLeft size={18} strokeWidth={1.6} />
            </button>
            <button type="button" className="rail-btn" aria-label="Scroll right" onClick={() => nudge(1)}>
              <ChevronRight size={18} strokeWidth={1.6} />
            </button>
          </div>
        }
      />
      <div className="arrivals-rail" ref={railRef}>
        {items.map((p, i) => (
          <div className="arrivals-slide" key={p.id}>
            <ProductCard
              p={p}
              index={i}
              onQuick={onQuick}
              activeId={activeId}
              onToggleActive={onToggleActive}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

function Shop() {
  const [intro, setIntro] = useState(true);
  const [bagOpen, setBagOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [quickProduct, setQuickProduct] = useState(null);
  const [activeCardId, setActiveCardId] = useState(null);

  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('featured');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setIntro(false), 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (!e.target.closest('.pcard')) {
        setActiveCardId(null);
      }
    };
    document.addEventListener('pointerdown', onDocClick);
    return () => document.removeEventListener('pointerdown', onDocClick);
  }, []);

  const trendingItems = useMemo(() => products.filter((p) => p.trending), []);
  const bestSellers = useMemo(() => products.filter((p) => p.best), []);

  const filtered = useMemo(() => {
    const base = products.filter((p) => {
      if (category === 'All') return true;
      if (category === 'Sports') return (p.categories || []).includes('sports-wear');
      if (category === 'Sale') return p.was && p.was > p.price;
      return p.type === category;
    });
    if (sort === 'low') return [...base].sort((a, b) => a.price - b.price);
    if (sort === 'high') return [...base].sort((a, b) => b.price - a.price);
    return base;
  }, [category, sort]);

  const displayedCatalog = showAll || category !== 'All' ? filtered : filtered.slice(0, 12);

  const navigateTo = useCallback((id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const filterAndScroll = useCallback((cat) => {
    setCategory(cat);
    setShowAll(true);
    document.getElementById('discover')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleQuick = useCallback((p) => setQuickProduct(p), []);
  const handleToggleActive = useCallback((id) => setActiveCardId(id), []);

  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor />
      <AnimatePresence>
        {intro && (
          <motion.div
            className="intro-curtain"
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
            aria-hidden="true"
          >
            <motion.div
              className="intro-logo-wrap"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: LUX_EASE }}
            >
              <img src={img(LOGO)} alt="Casurina Lingerie" />
              <motion.span
                className="intro-rule"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.6, delay: 0.14, ease: LUX_EASE }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Header
        onSearch={() => setSearchOpen(true)}
        onWishlist={() => setWishOpen(true)}
        onAuth={() => setAuthOpen(true)}
        onBag={() => setBagOpen(true)}
        onNavigate={navigateTo}
      />

      <main id="top">
        <Hero
          onShop={() => filterAndScroll('Set')}
          onExplore={() => navigateTo('collections')}
        />

        <MarqueeBand items={MARQUEE_ITEMS} dark />

        {/* Interactive Nike-style Floating 3D Product Carousel (no rings) */}
        <section id="collections" className="showroom-sec">
          <div className="showroom-head-wrap">
            <SectionHeader
              eyebrow="Featured Exhibition"
              title={
                <>
                  Curated <em>silhouettes</em>
                </>
              }
              sub="Floating 3D product gallery — swipe or drag to explore, tap any piece to bring it forward or inspect."
              align="center"
              light
            />
          </div>
          <Showcase onQuick={handleQuick} />
        </section>

        {/* Trending This Week — exact 8 live homepage releases */}
        <TrendingRail
          items={trendingItems}
          onQuick={handleQuick}
          activeId={activeCardId}
          onToggleActive={handleToggleActive}
        />

        {/* Phase 3: The Panty Club + Best For Best You */}
        <BestForBestYou onQuick={handleQuick} onFilterCategory={filterAndScroll} />

        {/* Shop the Savings / Exclusive Deals */}
        <ExclusiveDeals />

        {/* Phase 5: Shape Up For The Shenanigans */}
        <ShapeUpCampaign
          onQuick={handleQuick}
          activeCardId={activeCardId}
          onToggleActive={handleToggleActive}
        />

        {/* Phase 4: Complete Best Sellers (all 8 live homepage bestsellers) */}
        <section id="best" className="sec best-sec">
          <SectionHeader
            eyebrow="Our Best Sellers"
            title="Customer favorites"
            sub="All 8 bestselling silhouettes featured on the original Casurina homepage."
            action={
              <button
                type="button"
                className="editorial-link"
                onClick={() => filterAndScroll('All')}
              >
                <span>View all {products.length} pieces</span>
                <ArrowRight size={15} strokeWidth={1.6} />
              </button>
            }
          />
          <div className="product-grid">
            {bestSellers.map((p, i) => (
              <ProductCard
                key={p.id}
                p={p}
                index={i}
                onQuick={handleQuick}
                activeId={activeCardId}
                onToggleActive={handleToggleActive}
              />
            ))}
          </div>
        </section>

        {/* Authentic Mumbai About Us & Promises */}
        <OurStory />

        {/* Phase 6: Customer Reviews (clearly marked demo content) */}
        <CustomerReviews onQuick={handleQuick} />

        {/* Phase 7: Get the Look — matched to real WooCommerce products */}
        <GetTheLook onQuick={handleQuick} />

        {/* Phase 8: Instagram Video & Reels Experience */}
        <InstagramReels onQuick={handleQuick} />

        {/* Complete 25-Product Discovery Catalogue */}
        <section id="discover" className="sec discover-sec">
          <SectionHeader
            eyebrow="Complete Catalogue"
            title="Shop all collections"
            sub={`All ${products.length} live WooCommerce products and 90 studio gallery photos synced locally from casurina.in.`}
          />

          <div className="discover-bar">
            <div className="filter-pills" role="group" aria-label="Filter by category">
              {['All', 'Bra', 'Panty', 'Set', 'Sports', 'Sale'].map((t) => {
                const active = t === category;
                return (
                  <button
                    key={t}
                    type="button"
                    className={`filter-pill ${active ? 'is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => setCategory(t)}
                  >
                    {active && (
                      <motion.span
                        layoutId="filter-active-bg"
                        className="filter-pill-bg"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="filter-pill-txt">{t}</span>
                  </button>
                );
              })}
            </div>

            <div className="discover-right">
              <span className="discover-count">{filtered.length} pieces</span>
              <label className="sort-wrap" htmlFor="catalog-sort">
                <span className="sr-only">Sort products</span>
                <select
                  id="catalog-sort"
                  name="sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                </select>
              </label>
            </div>
          </div>

          <div className="product-grid">
            {displayedCatalog.map((p, i) => (
              <ProductCard
                key={p.id}
                p={p}
                index={i}
                onQuick={handleQuick}
                activeId={activeCardId}
                onToggleActive={handleToggleActive}
              />
            ))}
          </div>

          {category === 'All' && !showAll && filtered.length > 12 && (
            <div className="discover-more">
              <button
                type="button"
                className="btn-lux btn-lux--burgundy"
                onClick={() => setShowAll(true)}
              >
                <span>Show all {filtered.length} products</span>
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </section>

        {/* Authentic FAQ from casurina.in */}
        <FaqSection />

        {/* Service Trust Strip */}
        <TrustStrip />

        <Newsletter />
      </main>

      <Footer onNavigate={navigateTo} />

      <CartDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        onShop={() => navigateTo('discover')}
        onCheckout={() => setCheckoutOpen(true)}
      />
      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
      <WishlistDrawer
        open={wishOpen}
        onClose={() => setWishOpen(false)}
        onQuick={setQuickProduct}
      />
      <QuickView
        p={quickProduct}
        onClose={() => setQuickProduct(null)}
        onAdded={() => setBagOpen(true)}
      />
      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onPick={setQuickProduct}
      />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <Toast />
    </MotionConfig>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Shop />
    </CartProvider>
  );
}
