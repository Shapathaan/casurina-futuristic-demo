import { Canvas, useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getAdaptiveDpr } from '../utils/webgl.js';

// Signed shortest offset around a circular carousel of length N, in [-N/2, +N/2]
function wrapOffset(raw, n) {
  let d = ((raw % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
}

// Create a rounded rectangular card geometry once and share across all product cards
function createRoundedCardGeo(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ShapeGeometry(s, 14);
  // Normalize UVs cleanly to [0..1]
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + hw) / w, (pos.getY(i) + hh) / h);
  }
  uv.needsUpdate = true;
  return geo;
}

// Subtle gradient card backdrop texture matching Casurina's blush/champagne/mauve palette
function createCardBackdropTexture(topHex, botHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, topHex);
  g.addColorStop(1, botHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 384);

  // Soft studio light pool behind the garment (no distracting rings or wireframes)
  const rg = ctx.createRadialGradient(128, 160, 12, 128, 160, 175);
  rg.addColorStop(0, 'rgba(255, 252, 248, 0.56)');
  rg.addColorStop(1, 'rgba(255, 252, 248, 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 256, 384);

  // Whisper-thin champagne hairline border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 236, 364);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft elliptical drop shadow under each floating card
function createShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 64, 6, 128, 64, 118);
  g.addColorStop(0, 'rgba(10, 2, 6, 0.62)');
  g.addColorStop(0.5, 'rgba(10, 2, 6, 0.24)');
  g.addColorStop(1, 'rgba(10, 2, 6, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const CARD_W = 2.08;
const CARD_H = 2.86;
const IMG_BOX_W = 1.96;
const IMG_BOX_H = 2.74;

function FloatingProductCard({
  item,
  index,
  total,
  ctl,
  cardGeo,
  shadowTex,
  onCardClick,
}) {
  const texture = useTexture(item.url);
  const groupRef = useRef();
  const cardMatRef = useRef();
  const imgRef = useRef();
  const imgMatRef = useRef();
  const shadowRef = useRef();
  const shadowMatRef = useRef();

  const backdropTex = useMemo(
    () => createCardBackdropTexture(item.topColor, item.botColor),
    [item.topColor, item.botColor]
  );

  useEffect(() => {
    if (texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
    }
    return () => backdropTex.dispose();
  }, [texture, backdropTex]);

  // Preserve original aspect ratio strictly — never distort product photography
  const aspect = texture.image ? texture.image.width / texture.image.height : 0.67;
  let drawH = IMG_BOX_H;
  let drawW = drawH * aspect;
  if (drawW > IMG_BOX_W) {
    drawW = IMG_BOX_W;
    drawH = drawW / aspect;
  }
  // Anchor bottom cleanly onto the card base floor (y = -CARD_H / 2 + 0.04)
  const imgBottomY = -CARD_H / 2 + 0.04 + drawH / 2;

  useFrame(({ clock, size }, dt) => {
    const group = groupRef.current;
    if (!group) return;
    const safeDt = Math.min(dt, 0.05);

    const offset = wrapOffset(index - ctl.pos, total);
    const absOff = Math.abs(offset);

    if (absOff > 3.15) {
      group.visible = false;
      return;
    }
    group.visible = true;

    const portAspect = size.width / Math.max(size.height, 1);
    const spacing = portAspect < 0.72 ? 1.82 : portAspect < 1.05 ? 2.15 : 2.38;

    // Reference-inspired floating 3D fanned card layout:
    // Center card rises forward largest & upright; flanking cards tuck behind in Z with gentle Y-angle & editorial cant.
    const activeEase = Math.max(0, 1 - absOff * 0.9);
    const activePop = activeEase * activeEase;

    const targetX = offset * spacing * (1 - Math.min(absOff, 3) * 0.075);
    const targetZ = -Math.pow(absOff, 1.28) * 1.38 + activePop * 0.78;
    const floatY = Math.sin(clock.elapsedTime * 1.15 + index * 1.3) * (0.025 + activePop * 0.03);
    const targetY = floatY + activePop * 0.08 - absOff * 0.06;

    const targetRotY = THREE.MathUtils.clamp(-offset * 0.34, -0.68, 0.68);
    const targetRotZ = THREE.MathUtils.clamp(-offset * 0.045, -0.095, 0.095);
    const targetScale = 0.9 + activePop * 0.17 - Math.min(absOff, 2.8) * 0.1;

    const k = Math.min(1, safeDt * 14);
    group.position.x += (targetX - group.position.x) * k;
    group.position.y += (targetY - group.position.y) * k;
    group.position.z += (targetZ - group.position.z) * k;
    group.rotation.y += (targetRotY - group.rotation.y) * k;
    group.rotation.z += (targetRotZ - group.rotation.z) * k;

    const nextS = group.scale.x + (targetScale - group.scale.x) * k;
    group.scale.setScalar(nextS);

    // Subtle pop-out elevation of the product image forward from the rounded backdrop slab
    if (imgRef.current) {
      const targetPopZ = item.cut ? 0.14 + activePop * 0.1 : 0.03;
      imgRef.current.position.z += (targetPopZ - imgRef.current.position.z) * k;
    }

    // Smooth depth falloff opacity (center 100%, flanking ~88%, outer ~56%)
    const depthAlpha = THREE.MathUtils.clamp(1.06 - absOff * 0.25, 0, 1);
    const finalAlpha = Math.pow(depthAlpha, 1.05);

    if (cardMatRef.current) cardMatRef.current.opacity = finalAlpha;
    if (imgMatRef.current) imgMatRef.current.opacity = finalAlpha;
    if (shadowMatRef.current) {
      shadowMatRef.current.opacity = finalAlpha * (0.42 + activePop * 0.22);
    }
    if (shadowRef.current) {
      shadowRef.current.scale.setScalar(0.92 + activePop * 0.14);
    }

    // Explicit render order prevents alpha-sorting artifacts between overlapping cutout edges
    group.renderOrder = Math.round(100 - absOff * 20);
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        if (!ctl.moved) onCardClick(index);
      }}
      onPointerOver={(e) => {
        if (e.pointerType !== 'mouse') return;
        e.stopPropagation();
        ctl.hoveringItem = true;
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        ctl.hoveringItem = false;
        document.body.style.cursor = '';
      }}
    >
      {/* Rounded luxury gradient card backdrop (no rings, no wireframes) */}
      <mesh geometry={cardGeo}>
        <meshBasicMaterial
          ref={cardMatRef}
          map={backdropTex}
          transparent
          opacity={1}
          toneMapped={false}
        />
      </mesh>

      {/* Authentic Casurina product cutout popping gently forward in Z-depth */}
      <mesh ref={imgRef} position={[0, imgBottomY, item.cut ? 0.18 : 0.03]}>
        <planeGeometry args={[drawW, drawH]} />
        <meshBasicMaterial
          ref={imgMatRef}
          map={texture}
          transparent
          alphaTest={item.cut ? 0.05 : 0}
          opacity={1}
          toneMapped={false}
        />
      </mesh>

      {/* Subtle hovering drop shadow directly beneath the floating card */}
      <mesh
        ref={shadowRef}
        position={[0, -CARD_H / 2 - 0.28, -0.18]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[CARD_W * 1.15, 0.95]} />
        <meshBasicMaterial
          ref={shadowMatRef}
          map={shadowTex}
          transparent
          depthWrite={false}
          opacity={0.45}
        />
      </mesh>
    </group>
  );
}

function CarouselRig({ items, ctl, onActive, onCardClick, mobile }) {
  const cardGeo = useMemo(() => createRoundedCardGeo(CARD_W, CARD_H, 0.14), []);
  const shadowTex = useMemo(() => createShadowTexture(), []);
  const lastActive = useRef(-1);

  useEffect(() => {
    return () => {
      cardGeo.dispose();
      shadowTex.dispose();
      document.body.style.cursor = '';
    };
  }, [cardGeo, shadowTex]);

  useFrame(({ camera, size, pointer }, dt) => {
    const safeDt = Math.min(dt, 0.05);
    const n = items.length;

    // Inertial coasting after drag/swipe release
    if (!ctl.dragging && !ctl.tweening && Math.abs(ctl.vel) > 0.002) {
      ctl.pos += ctl.vel * safeDt;
      ctl.vel *= Math.pow(0.05, safeDt);
      if (Math.abs(ctl.vel) <= 0.12) {
        ctl.vel = 0;
        ctl.requestSnap?.();
      }
    }

    // Adaptive responsive camera framing across 1920x1080 -> 390x844
    const aspect = size.width / Math.max(size.height, 1);
    const baseZ = aspect < 0.7 ? 7.6 : aspect < 1.0 ? 7.2 : aspect < 1.35 ? 6.8 : 6.45;
    const baseFov = aspect < 0.7 ? 42 : 36;
    if (Math.abs(camera.fov - baseFov) > 0.2) {
      camera.fov += (baseFov - camera.fov) * Math.min(1, safeDt * 6);
      camera.updateProjectionMatrix();
    }

    const px = mobile ? 0 : pointer.x * 0.28;
    const py = mobile ? 0 : pointer.y * 0.14;
    camera.position.x += (px - camera.position.x) * Math.min(1, safeDt * 3);
    camera.position.y += (0.06 + py - camera.position.y) * Math.min(1, safeDt * 3);
    camera.position.z += (baseZ - camera.position.z) * Math.min(1, safeDt * 3);
    camera.lookAt(0, -0.02, 0);

    // Track closest active product index
    const nearest = ((Math.round(ctl.pos) % n) + n) % n;
    if (nearest !== lastActive.current) {
      lastActive.current = nearest;
      ctl.activeIndex = nearest;
      onActive(nearest);
    }
  });

  return (
    <>
      <color attach="background" args={['#1a060e']} />
      <fog attach="fog" args={['#1a060e', 9.5, 16]} />

      {items.map((item, i) => (
        <FloatingProductCard
          key={item.id}
          item={item}
          index={i}
          total={items.length}
          ctl={ctl}
          cardGeo={cardGeo}
          shadowTex={shadowTex}
          onCardClick={onCardClick}
        />
      ))}
    </>
  );
}

export default function Showcase3D({
  items,
  ctl,
  onActive,
  onCardClick,
  inView = true,
  mobile = false,
  onContextLost,
}) {
  return (
    <Canvas
      frameloop={inView ? 'always' : 'demand'}
      dpr={getAdaptiveDpr(mobile)}
      gl={{
        antialias: true,
        powerPreference: 'default',
        preserveDrawingBuffer: false,
      }}
      camera={{
        position: [0, 0.06, mobile ? 7.6 : 6.45],
        fov: mobile ? 42 : 36,
        near: 0.1,
        far: 32,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          'webglcontextlost',
          (ev) => {
            ev.preventDefault();
            if (onContextLost) onContextLost();
          },
          { once: true }
        );
      }}
    >
      <CarouselRig
        items={items}
        ctl={ctl}
        onActive={onActive}
        onCardClick={onCardClick}
        mobile={mobile}
      />
    </Canvas>
  );
}
