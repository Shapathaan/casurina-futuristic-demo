import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Instagram,
  Check,
  Truck,
  PackageCheck,
  MessageCircle,
  ShieldCheck,
  MapPin,
  Clock,
  Smartphone,
} from 'lucide-react';
import { BRAND_INFO, deals, cutUrl, img, PAYMENT_BADGES, SITE } from '../data.js';
import { instagram } from '../social.js';
import { EditorialReveal, LUX_EASE, Reveal, SectionHeader } from './MotionPrimitives.jsx';

const PROMISE_ICONS = {
  shipping: Truck,
  discreet: PackageCheck,
  support: MessageCircle,
  checkout: ShieldCheck,
};

export function OurStory() {
  return (
    <section id="story" className="sec story-sec">
      <div className="story-grid">
        <div className="story-media-col">
          <EditorialReveal className="story-frame" parallax={5}>
            <img
              src={img('2026/09/1J5A9211-1.png')}
              alt="Casurina vintage floral cotton intimate wear editorial"
              loading="lazy"
              className="story-photo"
            />
          </EditorialReveal>
          <Reveal delay={0.22} className="story-stamp">
            <span className="story-stamp-num">Mumbai</span>
            <span className="story-stamp-lbl">Design Studio &amp; Hub · +100 Curated Essentials</span>
          </Reveal>
        </div>

        <div className="story-copy-col">
          <SectionHeader
            eyebrow="About Casurina"
            title={
              <>
                Crafted for comfort, designed for <em>confidence</em>
              </>
            }
          />
          <Reveal delay={0.12}>
            <p className="story-lead">
              Based out of Mumbai, Casurina blends contemporary design with skin-loving breathable
              cottons, smooth finishes, and gentle wire-free support — creating “forever pieces”
              built to move effortlessly with you through every chapter of life.
            </p>
          </Reveal>

          <Reveal delay={0.16} className="story-stats-row">
            {BRAND_INFO.stats.map((s) => (
              <div key={s.label}>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </Reveal>

          <div className="story-pillars">
            {BRAND_INFO.promises.map((item, i) => {
              const Icon = PROMISE_ICONS[item.id] || ShieldCheck;
              return (
                <Reveal key={item.id} delay={0.16 + i * 0.05} className="story-pillar">
                  <span className="story-pillar-icon" aria-hidden="true">
                    <Icon size={17} strokeWidth={1.55} />
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={0.32}>
            <a className="editorial-link" href={`${SITE}/about-us/`} target="_blank" rel="noreferrer">
              <span>Read our story on casurina.in</span>
              <ArrowRight size={15} strokeWidth={1.6} />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function ExclusiveDeals() {
  return (
    <section id="campaign" className="sec deals-sec">
      <SectionHeader
        eyebrow="Shop the Savings"
        title="Exclusive deals"
        sub="Curated seasonal offers on everyday bras, matching sets, and restful nightwear."
      />
      <div className="deals-grid">
        {deals.map((d, i) => {
          const cut = d.editorial ? null : cutUrl(d.img);
          return (
            <motion.a
              key={d.title}
              href={d.href || `${SITE}/shop/`}
              target="_blank"
              rel="noreferrer"
              className={`dcard ${cut ? 'dcard--cut' : 'dcard--editorial'}`}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.75, delay: i * 0.09, ease: LUX_EASE }}
            >
              <div className="dcard-stage">
                <div className="dcard-bg" style={{ background: d.bg }} aria-hidden="true">
                  <div className="dcard-arch" />
                </div>
                <div className="dcard-media">
                  <img
                    src={cut || img(d.img)}
                    alt={d.title}
                    loading="lazy"
                    className={cut ? 'dcard-img--cut' : 'dcard-img--ed'}
                  />
                </div>
              </div>

              <div className="dcard-info">
                <span className="dcard-kicker">{d.kicker}</span>
                <div className="dcard-row">
                  <h3>{d.title}</h3>
                  <ArrowUpRight size={18} strokeWidth={1.6} className="dcard-arrow" />
                </div>
                <p>{d.text}</p>
              </div>
            </motion.a>
          );
        })}
      </div>
    </section>
  );
}

export function TrustStrip() {
  return (
    <section className="trust-strip" aria-label="Casurina customer promises">
      <div className="trust-inner">
        {BRAND_INFO.promises.map((item) => {
          const Icon = PROMISE_ICONS[item.id] || ShieldCheck;
          return (
            <div key={item.id} className="trust-item">
              <span className="trust-icon" aria-hidden="true">
                <Icon size={19} strokeWidth={1.5} />
              </span>
              <div>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErr('Please enter a valid email address.');
      return;
    }
    setErr('');
    setSent(true);
  };

  return (
    <section id="news" className="news-sec">
      <div className="news-inner">
        <Reveal>
          <p className="eyebrow eyebrow--light">
            <span className="eyebrow-rule" aria-hidden="true" />
            Stay in Touch
          </p>
          <h2 className="news-title">
            15% off your first purchase &amp; <em>early access</em>
          </h2>
          <p className="news-sub">
            Receive quiet notes when new cotton silhouettes and matching sets arrive.
          </p>
        </Reveal>

        <Reveal delay={0.14} className="news-form-wrap">
          <AnimatePresence mode="wait">
            {sent ? (
              <motion.div
                key="done"
                className="news-done"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: LUX_EASE }}
              >
                <span className="news-done-icon">
                  <Check size={16} strokeWidth={2.2} />
                </span>
                <span>Thank you — demo only, use code CASURINA15 in the bag to preview 15% off.</span>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                className="news-form"
                onSubmit={submit}
                noValidate
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="news-input-row">
                  <input
                    id="newsletter-email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (err) setErr('');
                    }}
                    placeholder="Enter your email address"
                    aria-label="Email address"
                  />
                  <button type="submit" className="btn-lux btn-lux--champagne">
                    <span>Subscribe</span>
                    <ArrowRight size={15} strokeWidth={1.7} className="btn-arrow" />
                  </button>
                </div>
                {err && <p className="news-err" role="alert">{err}</p>}
              </motion.form>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <Reveal className="footer-brand">
          <div className="footer-wordmark">
            <span className="footer-wm-main">CASURINA</span>
            <span className="footer-wm-sub">• LINGERIE •</span>
          </div>
          <p className="footer-desc">
            Comfort-first cotton intimate wear &amp; matching sets designed in Mumbai. Frontend
            redesign concept — not connected to live checkout or payments.
          </p>
          <div className="footer-address">
            <p><MapPin size={14} strokeWidth={1.6} /> <span>{BRAND_INFO.office}</span></p>
            <p><Clock size={14} strokeWidth={1.6} /> <span>{BRAND_INFO.hours}</span></p>
          </div>
          <a
            className="footer-social"
            href={instagram}
            target="_blank"
            rel="noreferrer"
            aria-label="Casurina on Instagram"
          >
            <Instagram size={17} strokeWidth={1.6} />
            <span>Follow @casurina</span>
          </a>
        </Reveal>

        <Reveal delay={0.08} className="footer-col">
          <h4>Category</h4>
          <ul>
            {[
              ['Bras', `${SITE}/product-category/bra/`],
              ['Panty', `${SITE}/product-category/panty/`],
              ['Two Piece Set', `${SITE}/product-category/two-pieces-set/`],
              ['Sports Wear', `${SITE}/product-category/sports-wear/`],
            ].map(([label, href]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer">
                  <span>{label}</span>
                  <ArrowUpRight size={13} strokeWidth={1.6} />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.14} className="footer-col">
          <h4>Company Info</h4>
          <ul>
            {[
              ['About Us', `${SITE}/about-us/`],
              ['Customer Service', `${SITE}/customer-service/`],
              ['Contact Us', `${SITE}/contact-us/`],
              ['Magazine', `${SITE}/blog/`],
              ['Privacy Policy', `${SITE}/privacy-policy/`],
            ].map(([label, href]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer">
                  <span>{label}</span>
                  <ArrowUpRight size={13} strokeWidth={1.6} />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.2} className="footer-col">
          <h4>Payment Methods</h4>
          <p className="footer-pay-text">
            Confirmed on casurina.in: <strong>UPI · Credit / Debit Cards · Cash on Delivery (COD)</strong>.
          </p>
          <div className="footer-pay-badges">
            <img src={img(PAYMENT_BADGES)} alt="Payment badges shown on casurina.in footer" loading="lazy" />
          </div>
          <div className="footer-app-note">
            <Smartphone size={15} strokeWidth={1.5} />
            <span>Download App · 15% off first purchase (original site promo)</span>
          </div>
        </Reveal>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Casurina Lingerie · Redesign Demonstration</span>
        <div className="footer-bottom-links">
          <button type="button" onClick={() => onNavigate('faq')}>FAQ</button>
          <button type="button" onClick={() => onNavigate('shape-up')}>Shape Up</button>
          <button type="button" onClick={() => onNavigate('discover')}>Shop All</button>
        </div>
      </div>
    </footer>
  );
}
