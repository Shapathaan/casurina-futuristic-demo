import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

// Unified luxury easing curves inspired by silk drape deceleration
export const LUX_EASE = [0.22, 1, 0.36, 1];
export const LUX_SPRING = { type: 'spring', stiffness: 320, damping: 28, mass: 0.9 };

export function Reveal({ children, delay = 0, y = 26, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.75, delay, ease: LUX_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function MaskedHeading({ as = 'h2', children, className = '', delay = 0 }) {
  const Tag = motion[as] || motion.h2;
  return (
    <motion.span
      className="mask-wrap"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 'some' }}
    >
      <Tag
        className={className}
        variants={{
          hidden: { y: '102%', opacity: 0 },
          show: {
            y: '0%',
            opacity: 1,
            transition: { duration: 0.85, delay, ease: LUX_EASE },
          },
        }}
      >
        {children}
      </Tag>
    </motion.span>
  );
}

export function SectionHeader({ eyebrow, title, sub, align = 'left', light = false, action = null }) {
  return (
    <header className={`sec-head sec-head--${align} ${light ? 'sec-head--light' : ''}`}>
      <div className="sec-head-copy">
        {eyebrow && (
          <motion.p
            className="eyebrow"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.6, ease: LUX_EASE }}
          >
            <span className="eyebrow-rule" aria-hidden="true" />
            {eyebrow}
          </motion.p>
        )}
        <MaskedHeading as="h2">{title}</MaskedHeading>
        {sub && (
          <motion.p
            className="sec-sub"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.7, delay: 0.12, ease: LUX_EASE }}
          >
            {sub}
          </motion.p>
        )}
      </div>
      {action && (
        <motion.div
          className="sec-head-action"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65, delay: 0.18, ease: LUX_EASE }}
        >
          {action}
        </motion.div>
      )}
    </header>
  );
}

// Restrained magnetic button for primary desktop CTAs (gracefully standard on touch devices)
export function MagneticButton({ children, className = '', strength = 0.22, onClick, type = 'button', ...rest }) {
  const ref = useRef(null);

  const onMove = (e) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * strength;
    const dy = (e.clientY - (r.top + r.height / 2)) * strength;
    gsap.to(ref.current, { x: dx, y: dy, duration: 0.32, ease: 'power3.out' });
  };

  const onLeave = () => {
    if (!ref.current) return;
    gsap.to(ref.current, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.55)' });
  };

  return (
    <button
      ref={ref}
      type={type}
      className={className}
      onClick={onClick}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      {...rest}
    >
      {children}
    </button>
  );
}

// Clip-path scroll-triggered reveal wrapper for editorial photography
export function EditorialReveal({ children, className = '', parallax = 0 }) {
  const wrapRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => {
    if (!wrapRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrapRef.current,
        { clipPath: 'inset(10% 0% 0% 0%)', opacity: 0.85 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top 86%',
            once: true,
          },
        }
      );

      if (parallax && innerRef.current) {
        gsap.fromTo(
          innerRef.current,
          { yPercent: -parallax },
          {
            yPercent: parallax,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          }
        );
      }
    }, wrapRef);

    return () => ctx.revert();
  }, [parallax]);

  return (
    <div ref={wrapRef} className={className}>
      <div ref={innerRef} className="ed-parallax-inner">
        {children}
      </div>
    </div>
  );
}

export function MarqueeBand({ items, dark = false }) {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div className={`marquee-band ${dark ? 'marquee-band--dark' : ''}`} aria-hidden="true">
      <div className="marquee-track">
        {repeated.map((label, i) => (
          <span key={i} className="marquee-item">
            <span>{label}</span>
            <i className="marquee-diamond" />
          </span>
        ))}
      </div>
    </div>
  );
}
