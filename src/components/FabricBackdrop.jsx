import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getAdaptiveDpr, isMobileViewport, prefersReducedMotion, supportsWebGL, WebGLBoundary } from '../utils/webgl.js';

const VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Flowing luxury silk/satin drape shader inspired by Casurina's deep burgundy, rose & champagne palette.
// Ultra-lightweight single fullscreen quad — runs smoothly at 60fps on iOS Safari and Android Chrome.
const FRAG = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uAspect;

  float silkWave(vec2 p, float t) {
    float w1 = sin(p.x * 2.4 + p.y * 1.15 - t * 0.42);
    float w2 = sin(p.x * 4.1 - p.y * 2.3 + t * 0.31 + w1 * 0.65);
    float w3 = cos(p.y * 3.4 + p.x * 1.6 - t * 0.24 + w2 * 0.45);
    return w1 * 0.45 + w2 * 0.35 + w3 * 0.2;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(max(uAspect, 0.75), 1.0);

    // Gentle pointer/touch ripple influence
    vec2 ptr = (uPointer - 0.5) * vec2(max(uAspect, 0.75), 1.0);
    float dist = length(p - ptr);
    float ripple = exp(-dist * 2.6) * sin(dist * 10.0 - uTime * 1.5) * 0.06;

    float t = uTime * 0.85;
    float h = silkWave(p + vec2(0.0, ripple), t);
    float hx = silkWave(p + vec2(0.03, ripple), t) - h;
    float hy = silkWave(p + vec2(0.0, 0.03 + ripple), t) - h;

    vec3 normal = normalize(vec3(-hx * 5.2, -hy * 5.2, 1.0));
    vec3 lightDir = normalize(vec3(0.45 + (uPointer.x - 0.5) * 0.4, 0.55, 0.78));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(lightDir + viewDir);

    float diff = clamp(dot(normal, lightDir), 0.0, 1.0);
    // Anisotropic satin sheen highlight
    float spec = pow(clamp(dot(normal, halfVec), 0.0, 1.0), 14.0);
    float fresnel = pow(1.0 - clamp(dot(normal, viewDir), 0.0, 1.0), 2.2);

    vec3 noir = vec3(0.095, 0.022, 0.048);
    vec3 burgundy = vec3(0.32, 0.065, 0.145);
    vec3 rose = vec3(0.56, 0.24, 0.30);
    vec3 champagne = vec3(0.88, 0.77, 0.66);

    float fold = smoothstep(-0.85, 0.85, h);
    vec3 col = mix(noir, burgundy, fold * 0.88);
    col = mix(col, rose, smoothstep(0.52, 0.96, diff) * 0.26 + fresnel * 0.14);
    col += champagne * spec * 0.22;

    // Subtle right-side illumination behind the arched campaign portrait
    float spot = smoothstep(1.15, 0.0, length((uv - vec2(0.72, 0.44)) * vec2(1.1, 1.0)));
    col += vec3(0.24, 0.09, 0.12) * spot * 0.55;

    // Delicate lace-weave micro texture (ultra subtle)
    float weave = sin(uv.x * 180.0 + h * 1.6) * sin(uv.y * 140.0 - h * 1.4);
    col += weave * 0.008;

    // Elegant vignette darkening edges for text legibility
    float vig = smoothstep(1.08, 0.25, length(uv - vec2(0.52, 0.5)));
    col *= mix(0.62, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function SilkPlane({ pointerRef }) {
  const matRef = useRef();
  const smoothPtr = useRef(new THREE.Vector2(0.65, 0.45));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.65, 0.45) },
      uAspect: { value: 1.5 },
    }),
    []
  );

  useFrame(({ size }, dt) => {
    if (!matRef.current || document.hidden) return;
    const safeDt = Math.min(dt, 0.05);
    matRef.current.uniforms.uTime.value += safeDt;
    matRef.current.uniforms.uAspect.value = size.width / Math.max(size.height, 1);
    smoothPtr.current.x += (pointerRef.current.x - smoothPtr.current.x) * Math.min(1, safeDt * 3);
    smoothPtr.current.y += (pointerRef.current.y - smoothPtr.current.y) * Math.min(1, safeDt * 3);
    matRef.current.uniforms.uPointer.value.copy(smoothPtr.current);
  });

  useEffect(() => {
    return () => {
      if (matRef.current) matRef.current.dispose();
    };
  }, []);

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}

/**
 * Full-bleed luxury burgundy/champagne silk shader backdrop for Hero campaign.
 * Renders cleanly on both desktop and mobile GPUs; pauses offscreen; falls back to CSS gradient.
 */
export default function FabricBackdrop({ hostRef, pointerRef }) {
  const [active, setActive] = useState(false);
  const [inView, setInView] = useState(true);
  const [lost, setLost] = useState(false);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    setMobile(isMobileViewport());
    setActive(supportsWebGL() && !prefersReducedMotion());
  }, []);

  useEffect(() => {
    if (!active || !hostRef?.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '80px 0px', threshold: 0 }
    );
    obs.observe(hostRef.current);
    return () => obs.disconnect();
  }, [active, hostRef]);

  if (!active || lost) return null;

  return (
    <WebGLBoundary fallback={null}>
      <div className="hero-fabric-canvas" aria-hidden="true">
        <Canvas
          frameloop={inView ? 'always' : 'demand'}
          dpr={getAdaptiveDpr(mobile)}
          orthographic
          camera={{ position: [0, 0, 1], zoom: 1 }}
          gl={{
            antialias: false,
            alpha: false,
            depth: false,
            stencil: false,
            powerPreference: 'default',
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const onLost = (e) => {
              e.preventDefault();
              setLost(true);
            };
            canvas.addEventListener('webglcontextlost', onLost, { once: true });
          }}
        >
          <SilkPlane pointerRef={pointerRef} />
        </Canvas>
      </div>
    </WebGLBoundary>
  );
}
