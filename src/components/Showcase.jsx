import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { collections, img, cutUrl, SITE } from '../data.js';
import { WebGLBoundary, supportsWebGL, prefersReducedMotion } from '../utils/webgl.js';
import { gsap, LUX_EASE } from './MotionPrimitives.jsx';

const Showroom3D = lazy(() => import('./Showcase3D.jsx'));
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function MobileGallery({ items, active, onSelect }) {
  const railRef = useRef(null);

  return (
    <div className="showroom-mobile">
      <div className="showroom-rail" ref={railRef}>
        {items.map((c, i) => (
          <a
            key={c.id}
            href={`${SITE}/product-category/${c.id}/`}
            target="_blank"
            rel="noreferrer"
            className={`showroom-mcard ${i === active ? 'is-active' : ''}`}
            onFocus={() => onSelect(i)}
          >
            <div className="showroom-mcard-bg">
              <div className="showroom-mcard-arch" />
            </div>
            <div className="showroom-mcard-media">
              <img src={c.url} alt={c.name} loading="lazy" />
            </div>
            <div className="showroom-mcard-meta">
              <span className="showroom-idx">0{i + 1}</span>
              <h3>{c.name}</h3>
              <p>{c.subtitle}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Showcase() {
  const items = useMemo(
    () =>
      collections.map((c) => {
        const cut = cutUrl(c.img);
        return { ...c, url: cut || img(c.img), cut: !!cut };
      }),
    []
  );

  const [active, setActive] = useState(0);
  const [can3D, setCan3D] = useState(false);
  const [inView, setInView] = useState(true);
  const stageRef = useRef(null);

  useEffect(() => {
    const check = () => setCan3D(window.innerWidth >= 900 && supportsWebGL() && !prefersReducedMotion());
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Pause Three.js frameloop whenever the showroom scrolls offscreen (eliminates idle GPU lag!)
  useEffect(() => {
    if (!can3D || !stageRef.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px 0px' }
    );
    obs.observe(stageRef.current);
    return () => obs.disconnect();
  }, [can3D]);

  const ctl = useRef({
    angle: 0,
    vel: 0,
    dragging: false,
    tweening: false,
    hovering: false,
    hoveringItem: false,
    moved: false,
    pausedUntil: 0,
    activeIndex: 0,
  }).current;

  const dragState = useRef({ down: false, startX: 0, lastX: 0, lastT: 0, dist: 0 });
  const tweenRef = useRef(null);

  const goTo = useCallback(
    (index) => {
      const normalized = ((index % items.length) + items.length) % items.length;
      const targetSlotAngle = -(normalized * TAU) / items.length;
      const delta = wrap(targetSlotAngle - ctl.angle);
      const nextAngle = ctl.angle + delta;

      tweenRef.current?.kill();
      ctl.vel = 0;
      ctl.tweening = true;
      ctl.pausedUntil = performance.now() + 4800;

      tweenRef.current = gsap.to(ctl, {
        angle: nextAngle,
        duration: 1.05,
        ease: 'power3.inOut',
        onComplete: () => {
          ctl.tweening = false;
        },
      });
      setActive(normalized);
    },
    [ctl, items.length]
  );

  useEffect(() => () => tweenRef.current?.kill(), []);

  const onPointerDown = (e) => {
    if (e.target.closest('button')) return;
    tweenRef.current?.kill();
    ctl.tweening = false;
    ctl.dragging = true;
    ctl.moved = false;
    ctl.vel = 0;
    ctl.pausedUntil = performance.now() + 4500;
    dragState.current = { down: true, startX: e.clientX, lastX: e.clientX, lastT: performance.now(), dist: 0 };
  };

  const onPointerMove = (e) => {
    if (!dragState.current.down) return;
    const now = performance.now();
    const dx = e.clientX - dragState.current.lastX;
    const dt = Math.max(8, now - dragState.current.lastT);
    dragState.current.dist += Math.abs(dx);
    if (dragState.current.dist > 6) ctl.moved = true;
    ctl.angle += dx * 0.0068;
    ctl.vel = Math.max(-3.6, Math.min(3.6, (dx * 0.0068) / (dt / 1000)));
    dragState.current.lastX = e.clientX;
    dragState.current.lastT = now;
  };

  const onPointerUp = () => {
    dragState.current.down = false;
    ctl.dragging = false;
    ctl.pausedUntil = performance.now() + 4500;
  };

  const cur = items[active] || items[0];

  return (
    <div className="showroom">
      {can3D ? (
        <div
          ref={stageRef}
          className="showroom-stage"
          onPointerEnter={() => {
            ctl.hovering = true;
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
          aria-label="Interactive 3D collection exhibition"
        >
          <WebGLBoundary fallback={<MobileGallery items={items} active={active} onSelect={setActive} />}>
            <Suspense
              fallback={
                <div className="showroom-loading">
                  <span>Preparing showroom exhibition…</span>
                </div>
              }
            >
              <Showroom3D items={items} ctl={ctl} onActive={setActive} onSelect={goTo} inView={inView} />
            </Suspense>
          </WebGLBoundary>

          {/* Soft vignette feathering into the surrounding burgundy chamber */}
          <div className="showroom-vignette" aria-hidden="true" />

          <button
            type="button"
            className="showroom-arrow showroom-arrow--prev"
            aria-label="Previous collection"
            onClick={() => goTo(active - 1)}
          >
            <ChevronLeft size={20} strokeWidth={1.5} />
          </button>

          <button
            type="button"
            className="showroom-arrow showroom-arrow--next"
            aria-label="Next collection"
            onClick={() => goTo(active + 1)}
          >
            <ChevronRight size={20} strokeWidth={1.5} />
          </button>

          <p className="showroom-hint" aria-hidden="true">
            Drag to rotate · Click any silhouette to focus
          </p>
        </div>
      ) : (
        <MobileGallery items={items} active={active} onSelect={setActive} />
      )}

      {/* Elegant animated collection readout + pagination */}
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
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.42, ease: LUX_EASE }}
              className="showroom-caption-inner"
            >
              <h3>{cur.name}</h3>
              <p>{cur.subtitle}</p>
              <a
                className="editorial-link editorial-link--light"
                href={`${SITE}/product-category/${cur.id}/`}
                target="_blank"
                rel="noreferrer"
              >
                <span>Explore {cur.name}</span>
                <ArrowRight size={15} strokeWidth={1.6} />
              </a>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="showroom-dots" role="tablist" aria-label="Select collection">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`View ${item.name}`}
              className={`showroom-dot ${i === active ? 'is-active' : ''}`}
              onClick={() => (can3D ? goTo(i) : setActive(i))}
            >
              <span />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
