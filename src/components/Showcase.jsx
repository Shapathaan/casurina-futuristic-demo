import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ShoppingBag, Eye } from 'lucide-react';
import { products, cutUrl, img, inr, discountPct } from '../data.js';
import { useCart } from '../store.jsx';
import { WebGLBoundary, supportsWebGL, prefersReducedMotion, isMobileViewport } from '../utils/webgl.js';
import { gsap, LUX_EASE } from './MotionPrimitives.jsx';

const Carousel3D = lazy(() => import('./Showcase3D.jsx'));

// Curated showcase of real Casurina bras, sports bras, panties & matching sets
const SHOWCASE_IDS = ['2339', '151', '2601', '2371', '2560', '2389', '2590', '2341'];

const CARD_TONES = {
  '2339': ['#f6e7e5', '#ddb9b6'],
  '151': ['#f7efe8', '#dcc4b5'],
  '2601': ['#f4ece4', '#d2baa6'],
  '2371': ['#efe2e7', '#c8a3b2'],
  '2560': ['#f8ebe0', '#e0ba9f'],
  '2389': ['#f5ebe4', '#d4b8a9'],
  '2590': ['#f4e6e8', '#d0a7b1'],
  '2341': ['#f8eee8', '#dec2b5'],
};

function FallbackCarousel({ items, active, onSelect, onQuick }) {
  return (
    <div className="showroom-mobile">
      <div className="showroom-rail">
        {items.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className={`showroom-mcard ${i === active ? 'is-active' : ''}`}
            onClick={() => {
              onSelect(i);
              if (onQuick) onQuick(p);
            }}
          >
            <div
              className="showroom-mcard-bg"
              style={{ background: `linear-gradient(170deg, ${p.topColor}, ${p.botColor})` }}
            />
            <div className="showroom-mcard-media">
              <img src={p.url} alt={p.name} loading="lazy" decoding="async" />
            </div>
            <div className="showroom-mcard-meta">
              <span className="showroom-idx">0{i + 1}</span>
              <h3>{p.name}</h3>
              <p>{inr(p.price)}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Showcase({ onQuick }) {
  const { addItem } = useCart();

  const items = useMemo(() => {
    const picked = SHOWCASE_IDS.map((id) => products.find((p) => String(p.id) === id)).filter(Boolean);
    const source = picked.length >= 4 ? picked : products.slice(0, 8);
    return source.map((p) => {
      const cut = cutUrl(p.img);
      const [topColor, botColor] = CARD_TONES[p.id] || ['#f6ebe5', '#d9bfb5'];
      return {
        ...p,
        url: cut || img(p.img),
        cut: Boolean(cut),
        topColor,
        botColor,
      };
    });
  }, []);

  const [active, setActive] = useState(0);
  const [can3D, setCan3D] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [inView, setInView] = useState(true);
  const stageRef = useRef(null);

  useEffect(() => {
    const update = () => {
      setMobile(isMobileViewport());
      setCan3D(supportsWebGL() && !prefersReducedMotion());
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  useEffect(() => {
    if (!can3D || contextLost || !stageRef.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '220px 0px', threshold: 0 }
    );
    obs.observe(stageRef.current);
    return () => obs.disconnect();
  }, [can3D, contextLost]);

  const ctl = useRef({
    pos: 0,
    vel: 0,
    dragging: false,
    tweening: false,
    hovering: false,
    hoveringItem: false,
    moved: false,
    pausedUntil: 0,
    activeIndex: 0,
    requestSnap: null,
  }).current;

  const dragRef = useRef({ down: false, lastX: 0, lastT: 0, dist: 0 });
  const tweenRef = useRef(null);

  const goTo = useCallback(
    (targetPos) => {
      const n = items.length;
      tweenRef.current?.kill();
      ctl.vel = 0;
      ctl.tweening = true;
      ctl.pausedUntil = performance.now() + 4800;

      tweenRef.current = gsap.to(ctl, {
        pos: targetPos,
        duration: 0.72,
        ease: 'power3.out',
        onComplete: () => {
          ctl.tweening = false;
          // Normalize position cleanly without visual jump
          ctl.pos = ((ctl.pos % n) + n) % n;
        },
      });
      setActive(((Math.round(targetPos) % n) + n) % n);
    },
    [ctl, items.length]
  );

  const goToIndex = useCallback(
    (idx) => {
      const n = items.length;
      const curMod = ((ctl.pos % n) + n) % n;
      let diff = idx - curMod;
      if (diff > n / 2) diff -= n;
      if (diff < -n / 2) diff += n;
      goTo(Math.round(ctl.pos + diff));
    },
    [ctl, goTo, items.length]
  );

  useEffect(() => {
    ctl.requestSnap = () => goTo(Math.round(ctl.pos));
    return () => {
      ctl.requestSnap = null;
      tweenRef.current?.kill();
    };
  }, [ctl, goTo]);

  // Smooth calm automatic progression — pauses while interacting, hovering, hidden, or offscreen
  useEffect(() => {
    if (!can3D || contextLost || !inView) return;
    const timer = setInterval(() => {
      if (document.hidden || ctl.dragging || ctl.hovering || ctl.hoveringItem || ctl.tweening) return;
      if (performance.now() < ctl.pausedUntil) return;
      goTo(Math.round(ctl.pos) + 1);
    }, 4600);
    return () => clearInterval(timer);
  }, [can3D, contextLost, inView, ctl, goTo]);

  const handleCardClick = useCallback(
    (idx) => {
      if (idx === ctl.activeIndex) {
        if (onQuick) onQuick(items[idx]);
      } else {
        goToIndex(idx);
      }
    },
    [ctl, goToIndex, items, onQuick]
  );

  const onPointerDown = (e) => {
    if (e.target.closest('button')) return;
    tweenRef.current?.kill();
    ctl.tweening = false;
    ctl.dragging = true;
    ctl.moved = false;
    ctl.vel = 0;
    ctl.pausedUntil = performance.now() + 5000;
    dragRef.current = { down: true, lastX: e.clientX, lastT: performance.now(), dist: 0 };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.down) return;
    const now = performance.now();
    const dx = e.clientX - dragRef.current.lastX;
    const dt = Math.max(8, now - dragRef.current.lastT);
    dragRef.current.dist += Math.abs(dx);
    if (dragRef.current.dist > 6) ctl.moved = true;
    const sens = mobile ? 0.0062 : 0.0042;
    ctl.pos -= dx * sens;
    ctl.vel = Math.max(-5.5, Math.min(5.5, (-dx * sens) / (dt / 1000)));
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastT = now;
  };

  const onPointerUp = () => {
    if (!dragRef.current.down) return;
    dragRef.current.down = false;
    ctl.dragging = false;
    ctl.pausedUntil = performance.now() + 5000;
    if (Math.abs(ctl.vel) < 0.35) {
      goTo(Math.round(ctl.pos));
    }
  };

  const handleContextLost = useCallback(() => setContextLost(true), []);

  const cur = items[active] || items[0];
  const pct = cur ? discountPct(cur.price, cur.was) : 0;
  const show3D = can3D && !contextLost;

  return (
    <div className="showroom">
      {show3D ? (
        <div
          ref={stageRef}
          className="showroom-stage showroom-stage--carousel"
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') ctl.hovering = true;
          }}
          onPointerLeave={() => {
            ctl.hovering = false;
            onPointerUp();
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          role="region"
          aria-label="Interactive 3D floating product carousel"
        >
          <WebGLBoundary
            fallback={<FallbackCarousel items={items} active={active} onSelect={setActive} onQuick={onQuick} />}
          >
            <Suspense
              fallback={
                <div className="showroom-loading">
                  <span>Loading 3D product gallery…</span>
                </div>
              }
            >
              <Carousel3D
                items={items}
                ctl={ctl}
                onActive={setActive}
                onCardClick={handleCardClick}
                inView={inView}
                mobile={mobile}
                onContextLost={handleContextLost}
              />
            </Suspense>
          </WebGLBoundary>

          <div className="showroom-vignette" aria-hidden="true" />

          <button
            type="button"
            className="showroom-arrow showroom-arrow--prev"
            aria-label="Previous product"
            onClick={() => goTo(Math.round(ctl.pos) - 1)}
          >
            <ChevronLeft size={20} strokeWidth={1.5} />
          </button>

          <button
            type="button"
            className="showroom-arrow showroom-arrow--next"
            aria-label="Next product"
            onClick={() => goTo(Math.round(ctl.pos) + 1)}
          >
            <ChevronRight size={20} strokeWidth={1.5} />
          </button>

          <p className="showroom-hint" aria-hidden="true">
            {mobile
              ? 'Swipe to browse · Tap center product to inspect'
              : 'Drag to browse · Click side card to center · Click active to inspect'}
          </p>
        </div>
      ) : (
        <FallbackCarousel items={items} active={active} onSelect={setActive} onQuick={onQuick} />
      )}

      {/* Elegant active product readout & direct shopping controls */}
      <div className="showroom-footer">
        <div className="showroom-counter">
          <span className="showroom-counter-cur">0{active + 1}</span>
          <span className="showroom-counter-line" aria-hidden="true" />
          <span className="showroom-counter-tot">0{items.length}</span>
        </div>

        <div className="showroom-caption">
          <AnimatePresence mode="wait">
            <motion.div
              key={cur.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.36, ease: LUX_EASE }}
              className="showroom-caption-inner"
            >
              <span className="showroom-cat-label">
                {cur.categories?.includes('sports-wear') ? 'Sports Bra' : cur.type}
                {pct > 0 ? ` · −${pct}%` : cur.tag ? ` · ${cur.tag}` : ''}
              </span>
              <h3>{cur.name}</h3>
              <p className="showroom-price-row">
                <strong>{inr(cur.price)}</strong>
                {cur.was && <s>{inr(cur.was)}</s>}
              </p>
              <div className="showroom-cta-row">
                <button
                  type="button"
                  className="btn-lux btn-lux--ivory showroom-btn"
                  onClick={() => addItem(cur)}
                >
                  <ShoppingBag size={14} strokeWidth={1.7} />
                  <span>Add to bag</span>
                </button>
                <button
                  type="button"
                  className="btn-lux btn-lux--outline-light showroom-btn"
                  onClick={() => onQuick && onQuick(cur)}
                >
                  <Eye size={14} strokeWidth={1.7} />
                  <span>Quick view</span>
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="showroom-dots" role="tablist" aria-label="Select featured product">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Focus ${item.name}`}
              className={`showroom-dot ${i === active ? 'is-active' : ''}`}
              onClick={() => (show3D ? goToIndex(i) : setActive(i))}
            >
              <span />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
