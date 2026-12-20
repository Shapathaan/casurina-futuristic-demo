import { lazy, Suspense, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { cutUrl, img, HERO_PRIMARY, HERO_COMPANION } from '../data.js';
import { gsap, LUX_EASE, MagneticButton } from './MotionPrimitives.jsx';

const FabricBackdrop = lazy(() => import('./FabricBackdrop.jsx'));

export default function Hero({ onShop, onExplore }) {
  const heroRef = useRef(null);
  const archParallaxRef = useRef(null);
  const modelParallaxRef = useRef(null);
  const vignetteParallaxRef = useRef(null);
  const pointerRef = useRef({ x: 0.65, y: 0.45 });

  const primarySrc = cutUrl(HERO_PRIMARY) || img(HERO_PRIMARY);
  const companionSrc = img(HERO_COMPANION);

  useEffect(() => {
    if (!heroRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      // Subtle editorial parallax tied smoothly to browser scrolling (zero scroll hijacking)
      gsap.to(archParallaxRef.current, {
        yPercent: 7,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.9,
        },
      });
      gsap.to(modelParallaxRef.current, {
        yPercent: -5,
        scale: 1.03,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.9,
        },
      });
      gsap.to(vignetteParallaxRef.current, {
        yPercent: -16,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const onPointerMove = (e) => {
    if (!heroRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(r.width, 1);
    const ny = (e.clientY - r.top) / Math.max(r.height, 1);
    pointerRef.current.x = Math.max(0, Math.min(1, nx));
    pointerRef.current.y = Math.max(0, Math.min(1, 1 - ny));
    if (e.pointerType !== 'mouse') return;
    const mx = (nx - 0.5) * 2;
    const my = (ny - 0.5) * 2;
    heroRef.current.style.setProperty('--hx', mx.toFixed(3));
    heroRef.current.style.setProperty('--hy', my.toFixed(3));
  };

  const onPointerLeave = () => {
    if (!heroRef.current) return;
    heroRef.current.style.setProperty('--hx', '0');
    heroRef.current.style.setProperty('--hy', '0');
  };

  return (
    <section
      ref={heroRef}
      className="hero-campaign"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      aria-label="Casurina seasonal campaign"
    >
      {/* Flowing GPU-friendly silk/satin shader backdrop (runs on mobile & desktop, pauses offscreen) */}
      <Suspense fallback={null}>
        <FabricBackdrop hostRef={heroRef} pointerRef={pointerRef} />
      </Suspense>
      {/* Subtle architectural burgundy silk illumination & watermark */}
      <div className="hero-bg-glow" aria-hidden="true" />
      <div className="hero-watermark" aria-hidden="true">CASURINA</div>
      <div className="hero-grain" aria-hidden="true" />

      <div className="hero-grid">
        <div className="hero-copy">
          <motion.p
            className="hero-eyebrow"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.55, ease: LUX_EASE }}
          >
            <span className="hero-eyebrow-line" aria-hidden="true" />
            <span>Signature Cotton Atelier · 20% Off Matching Sets</span>
          </motion.p>

          <h1 className="hero-title">
            <span className="mask-wrap">
              <motion.span
                initial={{ y: '112%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.95, delay: 0.65, ease: LUX_EASE }}
              >
                Comfort-first cotton,
              </motion.span>
            </span>
            <span className="mask-wrap">
              <motion.span
                initial={{ y: '112%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.95, delay: 0.78, ease: LUX_EASE }}
              >
                made to be <em className="hero-italic">lived in.</em>
              </motion.span>
            </span>
          </h1>

          <motion.p
            className="hero-lede"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.95, ease: LUX_EASE }}
          >
            Breathable wire-free bras, soft-waist panties, camisoles, and coordinated sets
            crafted for effortless everyday poise.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 1.08, ease: LUX_EASE }}
          >
            <MagneticButton className="btn-lux btn-lux--ivory" onClick={onShop}>
              <span>Shop matching sets</span>
              <ArrowRight size={16} strokeWidth={1.7} className="btn-arrow" />
            </MagneticButton>
            <MagneticButton className="btn-lux btn-lux--outline-light" onClick={onExplore}>
              <span>Explore showroom</span>
            </MagneticButton>
          </motion.div>

          <motion.dl
            className="hero-metrics"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.24, ease: LUX_EASE }}
          >
            <div>
              <dt>1M+</dt>
              <dd>Happy customers</dd>
            </div>
            <div>
              <dt>Cotton</dt>
              <dd>Skin-first weave</dd>
            </div>
            <div>
              <dt>−25%</dt>
              <dd>This week edit</dd>
            </div>
          </motion.dl>
        </div>

        {/* Right Editorial Stage: Arched signature campaign portrait + companion vignette */}
        <div className="hero-visual">
          <div ref={archParallaxRef} className="hero-arch-scroll">
            <motion.div
              className="hero-arch-frame"
              initial={{ opacity: 0, scale: 0.94, y: 28 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.15, delay: 0.55, ease: LUX_EASE }}
            >
              <div className="hero-arch-bg" aria-hidden="true">
                <div className="hero-arch-inner-line" />
                <div className="hero-arch-glow" />
              </div>

              <div className="hero-arch-clip">
                <div ref={modelParallaxRef} className="hero-primary-scroll">
                  <motion.img
                    src={primarySrc}
                    alt="Casurina deep burgundy cotton intimate wear"
                    className="hero-primary-img"
                    initial={{ opacity: 0, y: 42, scale: 1.06 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 1.25, delay: 0.72, ease: LUX_EASE }}
                  />
                </div>
              </div>

              <div className="hero-plate-tag" aria-hidden="true">
                <Sparkles size={12} strokeWidth={1.6} />
                <span>Campaign 01 · Signature Burgundy</span>
              </div>
            </motion.div>
          </div>

          {/* Overlapping companion editorial plate (reclining vintage floral bench shot) */}
          <div ref={vignetteParallaxRef} className="hero-vignette-scroll">
            <motion.button
              type="button"
              className="hero-vignette"
              onClick={onShop}
              initial={{ opacity: 0, y: 36, x: -16 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              transition={{ duration: 1.05, delay: 1.05, ease: LUX_EASE }}
              aria-label="Shop vintage floral matching set"
            >
              <div className="hero-vignette-img">
                <img src={companionSrc} alt="Casurina vintage floral cotton set editorial" />
              </div>
              <div className="hero-vignette-meta">
                <span className="hero-vignette-label">Edit 02</span>
                <strong>Vintage Floral Set</strong>
              </div>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Subtle scroll indicator */}
      <motion.div
        className="hero-scroll-cue"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.45, duration: 0.8 }}
        aria-hidden="true"
      >
        <span>Scroll</span>
        <i className="hero-scroll-line" />
      </motion.div>
    </section>
  );
}
