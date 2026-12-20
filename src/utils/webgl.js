import { Component } from 'react';

export class WebGLBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {}
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

let cachedWebGL = null;

/**
 * Single cached WebGL probe — immediately releases the temporary probe context
 * so mobile browsers (iOS Safari ~8-16 context cap) never leak contexts on resize.
 */
export const supportsWebGL = () => {
  if (cachedWebGL !== null) return cachedWebGL;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    cachedWebGL = Boolean(gl);
    if (gl) {
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    }
  } catch {
    cachedWebGL = false;
  }
  return cachedWebGL;
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isMobileViewport = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth < 900 ||
    window.matchMedia('(hover: none) and (pointer: coarse)').matches ||
    /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '')
  );
};

export const getAdaptiveDpr = (mobile) => {
  if (typeof window === 'undefined') return [1, 1];
  const dpr = window.devicePixelRatio || 1;
  return mobile ? [1, Math.min(dpr, 1.5)] : [1, Math.min(dpr, 1.5)];
};
