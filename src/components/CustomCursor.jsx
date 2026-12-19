import { useEffect, useRef } from 'react';
import { img } from '../data.js';

const INTERACTIVE_SEL = 'a, button, [role="button"], [role="tab"], summary, .pcard-stage, .gtl-stage, .reel-media, .bfbu-poster';
const TEXT_INPUT_SEL = 'input, textarea, select, [contenteditable="true"]';

/**
 * Custom desktop cursor rendering the user's exact root-level lingerie.png.
 * - Zero React state updates on pointermove (direct rAF transform3d writes)
 * - Auto-stops rAF when settled to keep idle CPU/GPU usage at 0%
 * - Preserves native caret & interaction on form fields and text selection
 * - Completely disabled on touch devices and prefers-reduced-motion
 */
export default function CustomCursor() {
  const elRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const el = elRef.current;
    if (!el) return;

    document.documentElement.classList.add('has-custom-cursor');

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;
    let visible = false;
    let hovered = false;
    let overInput = false;

    const applyClasses = () => {
      el.classList.toggle('is-visible', visible && !overInput);
      el.classList.toggle('is-hover', hovered);
    };

    const tick = () => {
      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx * 0.24;
      curY += dy * 0.24;
      el.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;

      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        curX = targetX;
        curY = targetY;
        visible = true;
      }
      const t = e.target;
      overInput = Boolean(t?.closest?.(TEXT_INPUT_SEL));
      hovered = !overInput && Boolean(t?.closest?.(INTERACTIVE_SEL));
      applyClasses();
      schedule();
    };

    const onDown = () => el.classList.add('is-pressed');
    const onUp = () => el.classList.remove('is-pressed');
    const onLeave = () => {
      visible = false;
      applyClasses();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={elRef} className="lingerie-cursor" aria-hidden="true">
      <img src={img('local:lingerie-cursor.png')} alt="" draggable="false" />
    </div>
  );
}
