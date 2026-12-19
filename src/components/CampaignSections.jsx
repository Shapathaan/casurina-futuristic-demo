import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  ShoppingBag,
  Star,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Instagram,
  Plus,
  Minus,
  Tag,
  Info,
} from 'lucide-react';
import {
  bestForYou,
  byId,
  demoReviews,
  faqs,
  getTheLookItems,
  img,
  inr,
  PANTY_CLUB_BANNER,
  shapeCategories,
} from '../data.js';
import { instagram, reels } from '../social.js';
import { useCart } from '../store.jsx';
import ProductCard from './ProductCard.jsx';
import { EditorialReveal, LUX_EASE, MagneticButton, Reveal, SectionHeader } from './MotionPrimitives.jsx';

/* =====================================================================
   PHASE 3: BEST FOR BEST YOU + THE PANTY CLUB BANNER
   ===================================================================== */
export function BestForBestYou({ onQuick, onFilterCategory }) {
  const railRef = useRef(null);

  const nudge = (dir) => {
    if (!railRef.current) return;
    const step = Math.min(railRef.current.clientWidth * 0.72, 340);
    railRef.current.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <section id="best-for-you" className="sec bfbu-sec">
      {/* Phase 4: Cinematic "The Panty Club" fashion campaign preserving original artwork */}
      <div className="panty-club-campaign">
        <div className="pcc-bg-glow" aria-hidden="true" />
        <div className="pcc-grid">
          <div className="pcc-copy">
            <Reveal>
              <p className="eyebrow eyebrow--light">
                <span className="eyebrow-rule" aria-hidden="true" />
                Capsule Campaign
              </p>
              <h2 className="pcc-title">
                The <em>Panty Club</em>
              </h2>
              <p className="pcc-sub">
                Your everyday essentials, made beautiful. Soft breathable cotton hipsters in
                delicate botanical prints and timeless solids crafted for zero-pinch comfort.
              </p>
            </Reveal>
            <Reveal delay={0.14} className="pcc-actions">
              <MagneticButton
                className="btn-lux btn-lux--ivory"
                onClick={() => onFilterCategory('Panty')}
              >
                <span>Explore The Panty Club</span>
                <ArrowRight size={15} strokeWidth={1.7} className="btn-arrow" />
              </MagneticButton>
            </Reveal>
          </div>

          <EditorialReveal className="pcc-media" parallax={4}>
            <img
              src={img(PANTY_CLUB_BANNER)}
              alt="The Panty Club — Your everyday essentials, made beautiful."
              loading="lazy"
              decoding="async"
            />
          </EditorialReveal>
        </div>
      </div>

      <SectionHeader
        eyebrow="Featured Showcase"
        title={
          <>
            Best for <em>best you</em>
          </>
        }
        sub="Signature Casurina silhouettes curated straight from the original collection showcase."
        action={
          <div className="rail-controls" aria-label="Scroll Best For Best You showcase">
            <button type="button" className="rail-btn" aria-label="Previous" onClick={() => nudge(-1)}>
              <ChevronLeft size={18} strokeWidth={1.6} />
            </button>
            <button type="button" className="rail-btn" aria-label="Next" onClick={() => nudge(1)}>
              <ChevronRight size={18} strokeWidth={1.6} />
            </button>
          </div>
        }
      />

      <div className="bfbu-rail" ref={railRef}>
        {bestForYou.map((item, i) => {
          const prod = byId(item.productId);
          return (
            <motion.article
              key={item.id}
              className="bfbu-card"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.14 }}
              transition={{ duration: 0.68, delay: Math.min(i, 4) * 0.06, ease: LUX_EASE }}
            >
              <div
                className="bfbu-poster"
                onClick={() => onQuick(prod)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onQuick(prod);
                  }
                }}
              >
                <img src={img(item.img)} alt={item.title} loading="lazy" />
              </div>
              <div className="bfbu-info">
                <h3>{item.title}</h3>
                <p>{item.subtitle}</p>
                <div className="bfbu-actions">
                  <button
                    type="button"
                    className="editorial-link"
                    onClick={() => onQuick(prod)}
                  >
                    <span>Shop now</span>
                    <ArrowRight size={14} strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    className="bfbu-cat-btn"
                    onClick={() => onFilterCategory(item.filterType)}
                  >
                    View {item.filterType}
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}

/* =====================================================================
   PHASE 5: SHAPE UP FOR THE SHENANIGANS
   ===================================================================== */
export function ShapeUpCampaign({ onQuick, activeCardId, onToggleActive }) {
  const [selected, setSelected] = useState(shapeCategories[0].id);
  const current = shapeCategories.find((c) => c.id === selected) || shapeCategories[0];
  const related = current.relatedIds.map((id) => byId(id)).filter(Boolean);

  const onTilt = (e) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 10;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -10;
    e.currentTarget.style.setProperty('--rx', `${y.toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--ry', `${x.toFixed(2)}deg`);
  };

  const onUntilt = (e) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };

  return (
    <section id="shape-up" className="shape-sec">
      <div className="shape-bg-glow" aria-hidden="true" />
      <div className="shape-inner">
        <SectionHeader
          eyebrow="Shapewear Campaign"
          title={
            <>
              Shape up for the <em>shenanigans</em>
            </>
          }
          sub="Shapewear crafted to elevate your silhouette from every angle. Select a focus area below to explore related Casurina essentials."
          align="center"
          light
        />

        <div className="shape-grid" role="tablist" aria-label="Shape Up focus areas">
          {shapeCategories.map((cat, i) => {
            const isOn = cat.id === selected;
            return (
              <motion.button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isOn}
                className={`shape-card ${isOn ? 'is-selected' : ''}`}
                onClick={() => setSelected(cat.id)}
                onPointerMove={onTilt}
                onPointerLeave={onUntilt}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{ duration: 0.72, delay: i * 0.06, ease: LUX_EASE }}
              >
                <div className="shape-card-img-wrap">
                  <img src={img(cat.img)} alt={`Shape Up — ${cat.label}`} loading="lazy" />
                  <div className="shape-card-sheen" aria-hidden="true" />
                </div>
                <div className="shape-card-label">
                  <span className="shape-card-idx">0{i + 1}</span>
                  <strong>{cat.label}</strong>
                  <i className="shape-card-bar" aria-hidden="true" />
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Interactive selected-category panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            className="shape-detail-panel"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.42, ease: LUX_EASE }}
          >
            <div className="shape-detail-head">
              <div>
                <p className="eyebrow eyebrow--light">
                  <span className="eyebrow-rule" aria-hidden="true" />
                  Focus · {current.label}
                </p>
                <h3>{current.headline}</h3>
                <p className="shape-detail-copy">{current.text}</p>
              </div>
              <p className="shape-honesty-note">
                <Info size={14} strokeWidth={1.7} />
                <span>
                  Dedicated shapewear SKUs aren’t yet published in casurina.in’s public WooCommerce
                  API — showing closest available silhouettes below.
                </span>
              </p>
            </div>

            <div className="product-grid shape-products">
              {related.map((p, i) => (
                <ProductCard
                  key={`${current.id}-${p.id}`}
                  p={p}
                  index={i}
                  onQuick={onQuick}
                  activeId={activeCardId}
                  onToggleActive={onToggleActive}
                  surface="light"
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/* =====================================================================
   PHASE 6: CUSTOMER REVIEWS (HONESTLY MARKED DEMO CONTENT)
   ===================================================================== */
export function CustomerReviews({ onQuick }) {
  const [idx, setIdx] = useState(0);
  const total = demoReviews.length;

  const step = (d) => setIdx((v) => (v + d + total) % total);

  // Show 3 cards on desktop starting from idx
  const visible = [0, 1, 2].map((o) => demoReviews[(idx + o) % total]);

  return (
    <section id="reviews" className="sec reviews-sec">
      <SectionHeader
        eyebrow="Customer Voices"
        title={
          <>
            Reviews &amp; <em>reflections</em>
          </>
        }
        sub="Animated testimonial layout ready for verified WooCommerce buyer reviews."
        action={
          <div className="rail-controls">
            <button type="button" className="rail-btn" aria-label="Previous review" onClick={() => step(-1)}>
              <ChevronLeft size={18} strokeWidth={1.6} />
            </button>
            <button type="button" className="rail-btn" aria-label="Next review" onClick={() => step(1)}>
              <ChevronRight size={18} strokeWidth={1.6} />
            </button>
          </div>
        }
      />

      <Reveal className="demo-banner">
        <Info size={15} strokeWidth={1.7} />
        <span>
          <strong>Demonstration content:</strong> casurina.in’s public Store API currently returns{' '}
          <strong>0</strong> verified customer reviews (its homepage contains unfinished theme
          placeholder text). No real testimonials or ratings have been fabricated below.
        </span>
      </Reveal>

      <div className="reviews-grid">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((rev, i) => {
            const prod = byId(rev.productId);
            return (
              <motion.article
                key={`${rev.id}-${idx}`}
                className="rev-card"
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.98 }}
                transition={{ duration: 0.42, delay: i * 0.06, ease: LUX_EASE }}
              >
                <div className="rev-top">
                  <div className="rev-stars" aria-label={`${rev.rating} out of 5 stars (sample)`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <motion.span
                        key={n}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.1 + n * 0.05, duration: 0.3 }}
                      >
                        <Star
                          size={14}
                          fill={n <= rev.rating ? 'currentColor' : 'none'}
                          strokeWidth={1.6}
                        />
                      </motion.span>
                    ))}
                  </div>
                  <span className="rev-demo-pill">Demo Sample</span>
                </div>

                <h3>{rev.title}</h3>
                <p className="rev-text">{rev.text}</p>

                <div className="rev-foot">
                  <div>
                    <strong>{rev.author}</strong>
                    <span>{rev.location}</span>
                  </div>
                  <button type="button" className="rev-prod-link" onClick={() => onQuick(prod)}>
                    <span>{prod.type}</span>
                    <ArrowUpRight size={13} />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}

/* =====================================================================
   PHASE 7: GET THE LOOK (REAL MATCHING CASURINA PRODUCTS)
   ===================================================================== */
export function GetTheLook({ onQuick }) {
  const { addItem } = useCart();

  return (
    <section id="get-the-look" className="sec gtl-sec">
      <SectionHeader
        eyebrow="Social Commerce"
        title={
          <>
            Get the <em>look</em>
          </>
        }
        sub="Shop authentic Casurina campaign portraits directly matched to live WooCommerce products."
      />

      <div className="gtl-grid">
        {getTheLookItems.map((look, i) => {
          const prod = byId(look.productId);
          return (
            <motion.article
              key={look.id}
              className="gtl-card"
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.14 }}
              transition={{ duration: 0.72, delay: i * 0.07, ease: LUX_EASE }}
            >
              <div className="gtl-stage" onClick={() => onQuick(prod)}>
                <img src={img(look.img)} alt={look.label} loading="lazy" />
                <button
                  type="button"
                  className="gtl-pin"
                  style={{ left: `${look.tagX}%`, top: `${look.tagY}%` }}
                  aria-label={`Inspect ${prod.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuick(prod);
                  }}
                >
                  <Tag size={12} strokeWidth={1.9} />
                </button>
                <span className="gtl-label">{look.label}</span>
              </div>

              <div className="gtl-info">
                <div className="gtl-prod">
                  <img src={img(prod.img)} alt="" loading="lazy" className="gtl-mini-thumb" />
                  <div className="gtl-prod-copy">
                    <span>{prod.type}</span>
                    <button type="button" onClick={() => onQuick(prod)}>
                      {prod.name}
                    </button>
                    <strong>
                      {inr(prod.price)}{' '}
                      {prod.was && <s>{inr(prod.was)}</s>}
                    </strong>
                  </div>
                </div>
                <div className="gtl-actions">
                  <button
                    type="button"
                    className="gtl-shop-btn"
                    onClick={() => addItem(prod)}
                  >
                    <ShoppingBag size={14} strokeWidth={1.7} />
                    <span>Add</span>
                  </button>
                  <button
                    type="button"
                    className="gtl-view-btn"
                    onClick={() => onQuick(prod)}
                  >
                    Shop this look
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}

/* =====================================================================
   PHASE 8: INSTAGRAM VIDEO & REELS EXPERIENCE
   ===================================================================== */
function ReelCard({ item, onQuick, index }) {
  const videoRef = useRef(null);
  const wrapRef = useRef(null);
  const [playing, setPlaying] = useState(Boolean(item.src));
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [simPlaying, setSimPlaying] = useState(false);

  const prod = byId(item.productId);
  const hasRealVideo = Boolean(item.src);

  // Lazy load video play/pause when entering viewport
  useEffect(() => {
    if (!hasRealVideo || !wrapRef.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!videoRef.current) return;
        if (entry.isIntersecting) {
          videoRef.current.play().catch(() => {});
          setPlaying(true);
        } else {
          videoRef.current.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(wrapRef.current);
    return () => obs.disconnect();
  }, [hasRealVideo]);

  // Smooth preview progress indicator when simulating reel preview on static authentic photo
  useEffect(() => {
    if (hasRealVideo || !simPlaying) return;
    const timer = setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 2));
    }, 120);
    return () => clearInterval(timer);
  }, [hasRealVideo, simPlaying]);

  const togglePlay = (e) => {
    e.stopPropagation();
    if (hasRealVideo && videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
        setPlaying(true);
      } else {
        videoRef.current.pause();
        setPlaying(false);
      }
    } else {
      setSimPlaying((v) => !v);
    }
  };

  const toggleSound = (e) => {
    e.stopPropagation();
    if (hasRealVideo && videoRef.current) {
      videoRef.current.muted = !muted;
    }
    setMuted((m) => !m);
  };

  const isActive = hasRealVideo ? playing : simPlaying;

  return (
    <motion.article
      ref={wrapRef}
      className={`reel-card ${isActive ? 'is-playing' : ''}`}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.72, delay: index * 0.07, ease: LUX_EASE }}
    >
      <div className="reel-media" onClick={togglePlay}>
        {hasRealVideo ? (
          <video
            ref={videoRef}
            src={item.src}
            poster={img(item.poster)}
            muted={muted}
            loop
            playsInline
            preload="metadata"
            onTimeUpdate={(e) => {
              const el = e.currentTarget;
              if (el.duration) setProgress((el.currentTime / el.duration) * 100);
            }}
          />
        ) : (
          <img
            src={img(item.poster)}
            alt={item.title}
            loading="lazy"
            className={simPlaying ? 'reel-kenburns' : ''}
          />
        )}

        {/* Top bar: honest status pill + audio toggle */}
        <div className="reel-top">
          <span className="reel-pill">
            {hasRealVideo ? 'Reel' : `Preview · ${item.duration}`}
          </span>
          <button
            type="button"
            className="reel-ctrl-btn"
            aria-label={muted ? 'Unmute video' : 'Mute video'}
            onClick={toggleSound}
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
        </div>

        {/* Center play/pause affordance */}
        <button
          type="button"
          className="reel-play-btn"
          aria-label={isActive ? 'Pause reel' : 'Play reel'}
          onClick={togglePlay}
        >
          {isActive ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}
        </button>

        {/* Bottom overlay: progress bar + caption + product tag */}
        <div className="reel-bottom" onClick={(e) => e.stopPropagation()}>
          <div className="reel-progress" aria-hidden="true">
            <span style={{ width: `${progress}%` }} />
          </div>
          <h3>{item.title}</h3>
          <p>{item.caption}</p>
          <div className="reel-cta-row">
            <button type="button" className="reel-shop-tag" onClick={() => onQuick(prod)}>
              <ShoppingBag size={12} />
              <span>Shop · {inr(prod.price)}</span>
            </button>
            <a
              href={item.link || instagram}
              target="_blank"
              rel="noreferrer"
              className="reel-ig-link"
              aria-label={`Open ${item.title} on Instagram`}
            >
              <Instagram size={14} />
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function InstagramReels({ onQuick }) {
  return (
    <section id="feed" className="sec feed-sec">
      <SectionHeader
        eyebrow="Shop the Feed · Instagram"
        title={
          <>
            Reels &amp; <em>campaign motion</em>
          </>
        }
        sub="Vertical lookbook reels linked directly to authentic Casurina silhouettes."
        action={
          <a className="editorial-link" href={instagram} target="_blank" rel="noreferrer">
            <Instagram size={15} strokeWidth={1.6} />
            <span>Follow @casurina</span>
            <ArrowUpRight size={14} strokeWidth={1.6} />
          </a>
        }
      />

      <Reveal className="demo-banner demo-banner--subtle">
        <Info size={15} strokeWidth={1.7} />
        <span>
          No official Instagram embeds are currently published on casurina.in (its 5 live{' '}
          <code>&lt;video&gt;</code> tags point to Wokiee theme stock clips). Cards below display
          authentic Casurina photography with full MP4 reel controls ready for your videos in{' '}
          <code>src/social.js</code>.
        </span>
      </Reveal>

      <div className="reels-grid">
        {reels.map((item, i) => (
          <ReelCard key={item.id} item={item} index={i} onQuick={onQuick} />
        ))}
      </div>
    </section>
  );
}

/* =====================================================================
   AUTHENTIC FAQ ACCORDION (FROM CASURINA.IN)
   ===================================================================== */
export function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section id="faq" className="sec faq-sec">
      <div className="faq-grid">
        <div className="faq-head">
          <SectionHeader
            eyebrow="Frequently Asked Questions"
            title={
              <>
                Your lingerie questions, <em>answered</em>
              </>
            }
            sub="Sizing guidance, 14-day returns, delicate fabric care, and pan-India or worldwide delivery."
          />
        </div>

        <div className="faq-list">
          {faqs.map((item, i) => {
            const open = openIdx === i;
            return (
              <div key={item.q} className={`faq-item ${open ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="faq-q"
                  aria-expanded={open}
                  onClick={() => setOpenIdx(open ? -1 : i)}
                >
                  <span>{item.q}</span>
                  <span className="faq-icon" aria-hidden="true">
                    {open ? <Minus size={16} /> : <Plus size={16} />}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.32, ease: LUX_EASE }}
                      className="faq-a-wrap"
                    >
                      <p className="faq-a">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
