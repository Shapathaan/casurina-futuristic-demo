import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { getAdaptiveDpr, isMobileViewport, supportsWebGL, WebGLBoundary } from '../utils/webgl.js';

/**
 * True 360-degree GLB/GLTF model viewer (used automatically whenever a product provides `modelUrl`).
 */
function RealModel({ url }) {
  const { scene } = useGLTF(url);
  const groupRef = useRef();

  const fitted = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = 2.65 / maxDim;
    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -box.min.y * scale - 1.28, -center.z * scale);
    return clone;
  }, [scene]);

  useFrame((_, dt) => {
    if (groupRef.current) groupRef.current.rotation.y += Math.min(dt, 0.05) * 0.28;
  });

  return (
    <group ref={groupRef}>
      <primitive object={fitted} />
    </group>
  );
}

/**
 * Honest Studio-Photo 3D Stage fallback when no .glb/.gltf mesh exists for the product.
 * Supports smooth drag/touch rotation (clamped ±32° yaw, ±12° pitch so the photo never flips blank),
 * pinch-to-zoom / mouse wheel zoom, rotational inertia, satin sheen light sweep, and pedestal depth.
 */
function PhotoStage({ imageUrl, isCutout, stateRef }) {
  const tex = useTexture(imageUrl);
  const rootRef = useRef();
  const sheenRef = useRef();

  useEffect(() => {
    if (tex) {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
    }
  }, [tex]);

  const aspect = tex.image ? tex.image.width / tex.image.height : 0.67;
  const maxH = 2.65;
  const maxW = 2.15;
  let h = maxH;
  let w = h * aspect;
  if (w > maxW) {
    w = maxW;
    h = w / aspect;
  }

  // Soft silk sheen gradient texture that drifts subtly across the frame on rotation
  const sheenTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, 'rgba(255,244,232,0)');
    g.addColorStop(0.45, 'rgba(255,244,232,0.16)');
    g.addColorStop(0.55, 'rgba(231,209,182,0.22)');
    g.addColorStop(1, 'rgba(255,244,232,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useEffect(() => () => sheenTex.dispose(), [sheenTex]);

  useFrame(({ clock, camera }, dt) => {
    const safeDt = Math.min(dt, 0.05);
    const st = stateRef.current;

    if (!st.dragging) {
      st.yaw += st.velX * safeDt;
      st.pitch += st.velY * safeDt;
      st.velX *= Math.pow(0.06, safeDt);
      st.velY *= Math.pow(0.06, safeDt);
      // Softly breathe around target angle
      if (Math.abs(st.velX) < 0.01) {
        st.yaw += (Math.sin(clock.elapsedTime * 0.45) * 0.14 - st.yaw) * Math.min(1, safeDt * 0.9);
        st.pitch += (0 - st.pitch) * Math.min(1, safeDt * 2.0);
      }
    }

    // Clamp to natural sculptural exhibition angles — never edge-on or flipped backwards
    st.yaw = Math.max(-0.58, Math.min(0.58, st.yaw));
    st.pitch = Math.max(-0.22, Math.min(0.22, st.pitch));

    if (rootRef.current) {
      rootRef.current.rotation.y += (st.yaw - rootRef.current.rotation.y) * Math.min(1, safeDt * 9);
      rootRef.current.rotation.x += (st.pitch - rootRef.current.rotation.x) * Math.min(1, safeDt * 9);
    }

    const targetZ = 5.4 / st.zoom;
    camera.position.z += (targetZ - camera.position.z) * Math.min(1, safeDt * 7);
    camera.lookAt(0, 0.04, 0);

    if (sheenRef.current) {
      sheenRef.current.position.x = st.yaw * 0.55;
      sheenRef.current.material.opacity = 0.25 + Math.abs(st.yaw) * 0.45;
    }
  });

  return (
    <group>
      {/* Subtle architectural champagne-burgundy studio pedestal */}
      <mesh position={[0, -1.36, 0]}>
        <cylinderGeometry args={[1.42, 1.56, 0.14, 64]} />
        <meshStandardMaterial color="#2a0c16" metalness={0.44} roughness={0.38} />
      </mesh>
      <mesh position={[0, -1.285, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.34, 1.42, 64]} />
        <meshStandardMaterial color="#cfa980" metalness={0.92} roughness={0.2} emissive="#e3c098" emissiveIntensity={0.24} />
      </mesh>

      <group ref={rootRef} position={[0, 0.02, 0]}>
        {/* Sculpted ivory-blush studio plate backing for depth */}
        <mesh position={[0, 0, -0.14]}>
          <boxGeometry args={[w + 0.22, h + 0.18, 0.04]} />
          <meshStandardMaterial color="#f5e9e3" roughness={0.55} metalness={0.08} />
        </mesh>
        {/* Hairline brushed champagne frame */}
        <mesh position={[0, 0, -0.165]}>
          <boxGeometry args={[w + 0.28, h + 0.24, 0.02]} />
          <meshStandardMaterial color="#cfa980" roughness={0.24} metalness={0.9} />
        </mesh>

        {/* Authentic Casurina product cutout / gallery photograph */}
        <mesh position={[0, 0, isCutout ? 0.06 : -0.1]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial
            map={tex}
            transparent={isCutout}
            alphaTest={isCutout ? 0.06 : 0}
            toneMapped={false}
          />
        </mesh>

        {/* Soft silk light-sweep overlay */}
        <mesh ref={sheenRef} position={[0, 0, isCutout ? 0.1 : -0.08]}>
          <planeGeometry args={[w * 0.9, h * 0.9]} />
          <meshBasicMaterial map={sheenTex} transparent depthWrite={false} opacity={0.28} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Interactive 3D Product Preview mounted inside QuickView.
 * - Uses GLB/GLTF 360° mesh viewer automatically if `product.modelUrl` exists.
 * - Falls back honestly to real studio photography on a 3D rotatable pedestal with touch & pinch-to-zoom.
 */
export default function ProductViewer3D({ product, imageUrl, isCutout }) {
  const [lost, setLost] = useState(false);
  const [mobile, setMobile] = useState(false);
  const hasModel = Boolean(product?.modelUrl);
  const canWebGL = supportsWebGL() && !lost;

  const stateRef = useRef({
    yaw: 0,
    pitch: 0,
    velX: 0,
    velY: 0,
    zoom: 1,
    dragging: false,
  });

  const gestureRef = useRef({
    pointers: new Map(),
    lastX: 0,
    lastY: 0,
    lastT: 0,
    pinchDist: null,
  });

  useEffect(() => {
    setMobile(isMobileViewport());
    stateRef.current = { yaw: 0, pitch: 0, velX: 0, velY: 0, zoom: 1, dragging: false };
  }, [imageUrl, product?.id]);

  if (!canWebGL || !imageUrl) {
    return (
      <div className="pv3d-fallback">
        <img src={imageUrl} alt={product?.name || 'Product'} />
      </div>
    );
  }

  const getPinch = (map) => {
    const pts = Array.from(map.values());
    if (pts.length < 2) return null;
    const dx = pts[0].x - pts[1].x;
    const dy = pts[0].y - pts[1].y;
    return Math.hypot(dx, dy);
  };

  const onPointerDown = (e) => {
    if (hasModel) return;
    gestureRef.current.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (gestureRef.current.pointers.size === 1) {
      stateRef.current.dragging = true;
      stateRef.current.velX = 0;
      stateRef.current.velY = 0;
      gestureRef.current.lastX = e.clientX;
      gestureRef.current.lastY = e.clientY;
      gestureRef.current.lastT = performance.now();
    } else if (gestureRef.current.pointers.size === 2) {
      gestureRef.current.pinchDist = getPinch(gestureRef.current.pointers);
    }
  };

  const onPointerMove = (e) => {
    if (hasModel || !gestureRef.current.pointers.has(e.pointerId)) return;
    gestureRef.current.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (gestureRef.current.pointers.size === 2) {
      const d = getPinch(gestureRef.current.pointers);
      if (d && gestureRef.current.pinchDist) {
        const ratio = d / gestureRef.current.pinchDist;
        stateRef.current.zoom = Math.max(0.85, Math.min(2.15, stateRef.current.zoom * ratio));
      }
      gestureRef.current.pinchDist = d;
      return;
    }

    const now = performance.now();
    const dx = e.clientX - gestureRef.current.lastX;
    const dy = e.clientY - gestureRef.current.lastY;
    const dt = Math.max(8, now - gestureRef.current.lastT);
    stateRef.current.yaw += dx * 0.0065;
    stateRef.current.pitch += dy * 0.0038;
    stateRef.current.velX = Math.max(-2.5, Math.min(2.5, (dx * 0.0065) / (dt / 1000)));
    stateRef.current.velY = Math.max(-1.2, Math.min(1.2, (dy * 0.0038) / (dt / 1000)));
    gestureRef.current.lastX = e.clientX;
    gestureRef.current.lastY = e.clientY;
    gestureRef.current.lastT = now;
  };

  const onPointerUp = (e) => {
    gestureRef.current.pointers.delete(e.pointerId);
    if (gestureRef.current.pointers.size < 2) gestureRef.current.pinchDist = null;
    if (gestureRef.current.pointers.size === 0) stateRef.current.dragging = false;
  };

  const onWheel = (e) => {
    if (hasModel) return;
    e.preventDefault();
    const next = stateRef.current.zoom * (e.deltaY > 0 ? 0.92 : 1.08);
    stateRef.current.zoom = Math.max(0.85, Math.min(2.15, next));
  };

  return (
    <div
      className="pv3d-wrap"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      role="region"
      aria-label={hasModel ? '360-degree 3D product preview' : 'Interactive 3D studio photo stage'}
    >
      <WebGLBoundary fallback={<div className="pv3d-fallback"><img src={imageUrl} alt={product?.name} /></div>}>
        <Canvas
          dpr={getAdaptiveDpr(mobile)}
          camera={{ position: [0, 0.12, 5.4], fov: 36, near: 0.1, far: 30 }}
          gl={{ antialias: true, powerPreference: 'default' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              'webglcontextlost',
              (ev) => {
                ev.preventDefault();
                setLost(true);
              },
              { once: true }
            );
          }}
        >
          <color attach="background" args={['#240813']} />
          <ambientLight intensity={0.75} color="#f5e6df" />
          <directionalLight position={[4, 6, 5]} intensity={1.8} color="#fff1e2" />
          <directionalLight position={[-4, 2, -2]} intensity={0.9} color="#c97486" />
          <Environment resolution={128} frames={1} environmentIntensity={0.55}>
            <Lightformer form="rect" intensity={2} position={[0, 4, 3]} scale={[6, 3, 1]} color="#fff3e6" />
            <Lightformer form="rect" intensity={1.1} position={[-4, 1, 0]} scale={[3, 4, 1]} color="#c76d82" />
          </Environment>

          <Suspense fallback={null}>
            {hasModel ? (
              <>
                <RealModel url={product.modelUrl} />
                <OrbitControls enablePan={false} enableDamping dampingFactor={0.08} minDistance={2.5} maxDistance={7.5} />
              </>
            ) : (
              <PhotoStage imageUrl={imageUrl} isCutout={isCutout} stateRef={stateRef} />
            )}
          </Suspense>
        </Canvas>
      </WebGLBoundary>

      <div className="pv3d-hud" aria-hidden="true">
        <span>
          {hasModel ? '360° Mesh · Drag / Pinch to inspect' : 'Studio Photo 3D Stage · Drag / Pinch to zoom'}
        </span>
      </div>
    </div>
  );
}
