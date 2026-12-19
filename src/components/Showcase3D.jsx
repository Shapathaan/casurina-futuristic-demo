import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial, useTexture } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const RADIUS = 3.2;
const ITEM_HEIGHT = 2.7;
const MAX_ITEM_WIDTH = 1.9;
const STAGE_TOP = 0.065;
const TAU = Math.PI * 2;
const AUTO_SPEED = 0.14; // calm, museum-paced slow rotation (rad/s)

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// Soft warm ivory-champagne arched silhouette glow texture (keeps dark garments luminous against burgundy chamber)
function createArchGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d');

  // Arched soft vertical plate
  const w = c.width;
  const h = c.height;
  ctx.clearRect(0, 0, w, h);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(28, h - 10);
  ctx.lineTo(28, w * 0.5 + 10);
  ctx.arc(w / 2, w * 0.5 + 10, w / 2 - 28, Math.PI, 0, false);
  ctx.lineTo(w - 28, h - 10);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 24, 0, h);
  grad.addColorStop(0, 'rgba(247, 232, 222, 0.42)');
  grad.addColorStop(0.45, 'rgba(235, 206, 194, 0.28)');
  grad.addColorStop(0.85, 'rgba(186, 140, 128, 0.12)');
  grad.addColorStop(1, 'rgba(120, 62, 74, 0.02)');
  ctx.fillStyle = grad;
  ctx.fill();

  // Whisper-thin champagne hairline border
  ctx.strokeStyle = 'rgba(223, 194, 158, 0.52)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft radial ground glow texture for spotlight pooling on dais
function createPoolTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
  g.addColorStop(0, 'rgba(236, 206, 178, 0.45)');
  g.addColorStop(0.42, 'rgba(202, 148, 134, 0.18)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function ExhibitionPiece({ item, index, total, ctl, archTex, poolTex, onSelect }) {
  const texture = useTexture(item.url);
  const stationRef = useRef();
  const faceRef = useRef();
  const figMatRef = useRef();
  const backMatRef = useRef();
  const rimMatRef = useRef();
  const poolMatRef = useRef();
  const smoothFocus = useRef(index === 0 ? 1 : 0);

  const aspect = texture.image ? texture.image.width / texture.image.height : 0.67;
  let height = ITEM_HEIGHT;
  let width = height * aspect;
  if (width > MAX_ITEM_WIDTH) {
    width = MAX_ITEM_WIDTH;
    height = width / aspect;
  }

  const slotAngle = (index * TAU) / total;
  const x = Math.sin(slotAngle) * RADIUS;
  const z = Math.cos(slotAngle) * RADIUS;

  useEffect(() => {
    if (texture) {
      texture.anisotropy = 4;
      texture.colorSpace = THREE.SRGBColorSpace;
    }
  }, [texture]);

  useFrame(({ camera }, dt) => {
    const rotY = ctl.angle;
    const worldAngle = wrap(slotAngle + rotY);
    const frontFactor = (Math.cos(worldAngle) + 1) * 0.5; // 1 at front, 0 at back
    const sharpFocus = Math.pow(Math.max(0, Math.cos(worldAngle)), 2.8);
    smoothFocus.current += (sharpFocus - smoothFocus.current) * Math.min(1, dt * 6);
    const f = smoothFocus.current;

    // World position to orient figure smoothly toward camera so it never rotates edge-on
    const wx = Math.sin(slotAngle + rotY) * RADIUS;
    const wz = Math.cos(slotAngle + rotY) * RADIUS;
    const yawToCam = Math.atan2(camera.position.x - wx, camera.position.z - wz);
    const sculpturalYaw = yawToCam * 0.9 + Math.sin(worldAngle) * 0.16;
    if (faceRef.current) {
      faceRef.current.rotation.y = sculpturalYaw - rotY;
    }

    // Subtle scale response for the featured front silhouette, bottom always flush on stage
    const scale = 0.87 + frontFactor * 0.08 + f * 0.11;
    if (stationRef.current) {
      stationRef.current.scale.setScalar(scale);
      stationRef.current.position.y = STAGE_TOP;
    }

    if (figMatRef.current) {
      figMatRef.current.opacity = 0.62 + frontFactor * 0.22 + f * 0.16;
    }
    if (backMatRef.current) {
      backMatRef.current.opacity = 0.42 + frontFactor * 0.26 + f * 0.28;
    }
    if (poolMatRef.current) {
      poolMatRef.current.opacity = 0.06 + f * 0.22;
    }
    if (rimMatRef.current) {
      rimMatRef.current.emissiveIntensity = 0.04 + f * 0.48;
    }
  });

  const backWidth = Math.max(width * 1.14, 1.56);
  const backHeight = height * 1.07;

  return (
    <group position={[x, STAGE_TOP, z]} ref={stationRef}>
      {/* Slim individual exhibition plinth — sleek burgundy top with thin champagne bevel ring */}
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.88, 0.95, 0.06, 48]} />
        <meshStandardMaterial color="#2a0c16" metalness={0.42} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.062, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.82, 0.88, 64]} />
        <meshStandardMaterial
          ref={rimMatRef}
          color="#cfa980"
          metalness={0.9}
          roughness={0.22}
          emissive="#e0b88f"
          emissiveIntensity={0.08}
        />
      </mesh>
      <mesh position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.82, 48]} />
        <meshStandardMaterial color="#31101d" metalness={0.28} roughness={0.56} />
      </mesh>
      <mesh position={[0, 0.068, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.5, 1.5]} />
        <meshBasicMaterial
          ref={poolMatRef}
          color="#e8c8a2"
          transparent
          opacity={0.12}
          depthWrite={false}
          map={poolTex}
        />
      </mesh>

      {/* Facing display group: smoothly damped toward viewer — NEVER edge-on */}
      <group ref={faceRef} position={[0, 0.065, 0]}>
        {/* Whisper-soft frosted champagne-ivory arch mount */}
        <mesh
          position={[0, backHeight / 2 - 0.04, -0.09]}
          onClick={(e) => {
            e.stopPropagation();
            if (!ctl.moved) onSelect(index);
          }}
        >
          <planeGeometry args={[backWidth, backHeight]} />
          <meshBasicMaterial
            ref={backMatRef}
            map={archTex}
            transparent
            opacity={0.7}
            depthWrite={false}
          />
        </mesh>

        {/* Authentic Casurina transparent cutout silhouette */}
        <mesh
          position={[0, height / 2, 0.02]}
          onClick={(e) => {
            e.stopPropagation();
            if (!ctl.moved) onSelect(index);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            ctl.hoveringItem = true;
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            ctl.hoveringItem = false;
            document.body.style.cursor = '';
          }}
        >
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial
            ref={figMatRef}
            map={texture}
            transparent
            alphaTest={item.cut ? 0.08 : 0}
            opacity={0.95}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function CentralDais({ poolTex }) {
  return (
    <group>
      {/* Reflective dark-stone architectural showroom floor (256px blur-pass for 60fps efficiency) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.26, 0]}>
        <circleGeometry args={[20, 72]} />
        <MeshReflectorMaterial
          blur={[160, 60]}
          resolution={256}
          mixBlur={0.92}
          mixStrength={0.68}
          roughness={0.82}
          depthScale={0.35}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#1a0910"
          metalness={0.32}
          mirror={0.28}
        />
      </mesh>

      {/* Outer stepped lacquer dais */}
      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[4.58, 4.82, 0.24, 96]} />
        <meshStandardMaterial color="#270b15" metalness={0.45} roughness={0.36} />
      </mesh>

      {/* Brushed champagne gold collar */}
      <mesh position={[0, -0.005, 0]}>
        <cylinderGeometry args={[4.5, 4.55, 0.045, 96]} />
        <meshStandardMaterial color="#c9a57e" metalness={0.92} roughness={0.22} />
      </mesh>

      {/* Inner velvet-burgundy exhibition stage */}
      <mesh position={[0, 0.035, 0]}>
        <cylinderGeometry args={[4.2, 4.3, 0.06, 96]} />
        <meshStandardMaterial color="#3b1020" metalness={0.22} roughness={0.62} />
      </mesh>

      {/* Fine recessed champagne track ring */}
      <mesh position={[0, 0.068, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[RADIUS - 0.025, RADIUS + 0.025, 128]} />
        <meshStandardMaterial
          color="#d8b994"
          metalness={0.88}
          roughness={0.24}
          emissive="#c99f77"
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* Subtle warm spotlight pool right at the front featured station */}
      <mesh position={[0, 0.072, RADIUS]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.2, 3.6]} />
        <meshBasicMaterial map={poolTex} transparent depthWrite={false} opacity={0.72} />
      </mesh>

      {/* Minimalist central sculptural atelier plinth */}
      <group position={[0, 0.06, 0]}>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[1.05, 1.32, 0.44, 64]} />
          <meshStandardMaterial color="#2a0d17" metalness={0.42} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[1.02, 1.04, 0.035, 64]} />
          <meshStandardMaterial color="#cba780" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.38, 0.62, 0.82, 64]} />
          <meshStandardMaterial color="#3e1121" metalness={0.35} roughness={0.46} />
        </mesh>
        <mesh position={[0, 1.28, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.04, 64]} />
          <meshStandardMaterial color="#cfa981" metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.32, 0]}>
          <cylinderGeometry args={[0.26, 0.36, 0.08, 48]} />
          <meshStandardMaterial color="#250b14" metalness={0.48} roughness={0.35} />
        </mesh>
      </group>

      {/* Subtle curved showroom cove wall far behind for cinematic depth */}
      <mesh position={[0, 3.8, -1]} rotation={[0, Math.PI * 0.42, 0]}>
        <cylinderGeometry args={[10.8, 10.8, 9, 72, 1, true, 0, Math.PI * 1.16]} />
        <meshStandardMaterial color="#230913" roughness={0.86} metalness={0.08} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

function ShowroomStage({ items, ctl, onActive, onSelect }) {
  const carouselRef = useRef();
  const lastActive = useRef(-1);
  const archTex = useMemo(() => createArchGlowTexture(), []);
  const poolTex = useMemo(() => createPoolTexture(), []);

  useEffect(() => {
    return () => {
      archTex.dispose();
      poolTex.dispose();
      document.body.style.cursor = '';
    };
  }, [archTex, poolTex]);

  useFrame(({ pointer, camera }, dt) => {
    const safeDt = Math.min(dt, 0.05);
    const now = performance.now();

    if (!ctl.dragging && !ctl.tweening) {
      if (Math.abs(ctl.vel) > 0.001) {
        ctl.angle += ctl.vel * safeDt;
        ctl.vel *= Math.pow(0.08, safeDt);
      } else {
        ctl.vel = 0;
        const paused = document.hidden || ctl.hovering || ctl.hoveringItem || now < ctl.pausedUntil;
        if (!paused) {
          ctl.angle += AUTO_SPEED * safeDt;
        }
      }
    }

    if (carouselRef.current) {
      carouselRef.current.rotation.y = ctl.angle;
    }

    // Smooth cinematic camera drift responsive to pointer + subtle front framing
    const targetX = pointer.x * 0.52;
    const targetY = 1.92 + pointer.y * 0.16;
    const targetZ = ctl.tweening ? 9.55 : 9.25;
    camera.position.x += (targetX - camera.position.x) * Math.min(1, safeDt * 2.2);
    camera.position.y += (targetY - camera.position.y) * Math.min(1, safeDt * 2.2);
    camera.position.z += (targetZ - camera.position.z) * Math.min(1, safeDt * 2.0);
    camera.lookAt(0, 1.38, 0.45);

    // Compute closest front-facing item
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < items.length; i++) {
      const d = Math.abs(wrap((i * TAU) / items.length + ctl.angle));
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    if (best !== lastActive.current) {
      lastActive.current = best;
      ctl.activeIndex = best;
      onActive(best);
    }
  });

  return (
    <>
      <color attach="background" args={['#1b070f']} />
      <fog attach="fog" args={['#1b070f', 11.5, 22]} />

      {/* Restrained luxury burgundy & champagne studio lighting */}
      <ambientLight intensity={0.6} color="#f1dfd7" />
      <directionalLight position={[4.5, 7.5, 6.5]} intensity={2.2} color="#fff1e2" />
      <directionalLight position={[-5.2, 4.2, -3.5]} intensity={1.1} color="#c97486" />
      <pointLight position={[0, 3.8, 5.4]} intensity={14} distance={14} decay={2} color="#f8dfc4" />
      <pointLight position={[0, 3.2, -2.4]} intensity={12} distance={12} decay={2} color="#d68b9b" />

      {/* Procedural offline reflections — zero CDN HDR dependencies */}
      <Environment resolution={256} frames={1} environmentIntensity={0.6}>
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[0, 6, 4]}
          scale={[10, 4, 1]}
          rotation={[Math.PI / 2.6, 0, 0]}
          color="#fff1e0"
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[-7, 3, -1]}
          scale={[6, 5, 1]}
          rotation={[0, Math.PI / 2, 0]}
          color="#c76d82"
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          position={[7, 3, 1]}
          scale={[6, 5, 1]}
          rotation={[0, -Math.PI / 2, 0]}
          color="#e8c398"
        />
      </Environment>

      <CentralDais poolTex={poolTex} />

      <group ref={carouselRef}>
        {items.map((item, i) => (
          <ExhibitionPiece
            key={item.id}
            item={item}
            index={i}
            total={items.length}
            ctl={ctl}
            archTex={archTex}
            poolTex={poolTex}
            onSelect={onSelect}
          />
        ))}
      </group>
    </>
  );
}

export default function Showcase3D({ items, ctl, onActive, onSelect, inView = true }) {
  return (
    <Canvas
      frameloop={inView ? 'always' : 'demand'}
      dpr={[1, 1.25]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 1.92, 9.25], fov: 35, near: 0.1, far: 45 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <ShowroomStage items={items} ctl={ctl} onActive={onActive} onSelect={onSelect} />
    </Canvas>
  );
}
