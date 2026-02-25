'use client';

import { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { createGlassMaterial, createInnerGlowMaterial } from '@/lib/three/glassMaterial';
import {
  mapUserProgressToSphere,
  calculateSphereLuminosity,
  getSeasonalTheme,
  getMilestoneConstellations,
} from '@/lib/three/mapUserProgressToSphere';
import { usePerformanceTier, getParticleCount, getShaderQuality } from '@/lib/utils/usePerformanceTier';
import type { SphereDataPoint } from '@/types';

/* ── Spherical coordinate helper ────────────────────────── */
function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi   = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
     radius * Math.cos(phi),
     radius * Math.sin(phi) * Math.sin(theta)
  );
}

/* ── Lat/lng grid lines on sphere surface ───────────────── */
const LAT_SEGMENTS = 8;
const LNG_SEGMENTS = 16;

function GlobeGrid({ radius = 1.005 }: { radius?: number }) {
  const points = useMemo(() => {
    const lines: THREE.BufferGeometry[] = [];

    // Latitude circles
    for (let li = 1; li < LAT_SEGMENTS; li++) {
      const lat    = -90 + (180 / LAT_SEGMENTS) * li;
      const verts: number[] = [];
      for (let j = 0; j <= 64; j++) {
        const lng = -180 + (360 / 64) * j;
        const v   = latLngToVector3(lat, lng, radius);
        verts.push(v.x, v.y, v.z);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      lines.push(g);
    }

    // Longitude lines
    for (let li = 0; li < LNG_SEGMENTS; li++) {
      const lng  = -180 + (360 / LNG_SEGMENTS) * li;
      const verts: number[] = [];
      for (let j = 0; j <= 32; j++) {
        const lat = -90 + (180 / 32) * j;
        const v   = latLngToVector3(lat, lng, radius);
        verts.push(v.x, v.y, v.z);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      lines.push(g);
    }

    return lines;
  }, [radius]);

  const lineObjects = useMemo(() => {
    const mat = new THREE.LineBasicMaterial({ color: '#1a1a1a', transparent: true, opacity: 0.04 });
    return points.map((geo) => new THREE.Line(geo, mat));
  }, [points]);

  return (
    <>
      {lineObjects.map((obj, i) => (
        <primitive key={i} object={obj} />
      ))}
    </>
  );
}

/* ── Anchor line from sphere surface to icon ────────────── */
function AnchorLine({
  from,
  to,
}: {
  from: THREE.Vector3;
  to: THREE.Vector3;
}) {
  const lineObj = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints([from, to]);
    const mat = new THREE.LineBasicMaterial({ color: '#1a1a1a', transparent: true, opacity: 0.12 });
    return new THREE.Line(geo, mat);
  }, [from, to]);

  return <primitive object={lineObj} />;
}

/* ── Satellite icon node (on surface) ──────────────────── */
function SatelliteNode({
  dataPoint,
  lat,
  lng,
}: {
  dataPoint: SphereDataPoint;
  lat: number;
  lng: number;
}) {
  const [hovered, setHovered] = useState(false);
  const pct     = dataPoint.value / dataPoint.maxValue;
  const surfPos = useMemo(() => latLngToVector3(lat, lng, 1.0),  [lat, lng]);
  const iconPos = useMemo(() => latLngToVector3(lat, lng, 1.28), [lat, lng]);

  return (
    <group>
      <AnchorLine from={surfPos} to={iconPos} />
      <group position={iconPos.toArray() as [number, number, number]}>
        <mesh
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <octahedronGeometry args={[0.065, 0]} />
          <meshStandardMaterial
            color={hovered ? '#1a1a1a' : '#6b6b6b'}
            transparent
            opacity={0.5 + pct * 0.5}
            roughness={0.3}
            metalness={0.4}
          />
        </mesh>
        {hovered && (
          <Html center distanceFactor={6}>
            <div
              style={{
                padding: '4px 10px',
                background: 'rgba(253,251,247,0.92)',
                border: '1px solid rgba(0,0,0,0.1)',
                borderRadius: 8,
                fontSize: 10,
                color: '#1a1a1a',
                whiteSpace: 'nowrap',
                fontFamily: 'Space Mono, monospace',
                letterSpacing: '0.06em',
                pointerEvents: 'none',
              }}
            >
              {dataPoint.label} {Math.round(pct * 100)}%
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

/* ── Dust particles (orbit outside globe group) ─────────── */
function DustParticles({ count, luminosity }: { count: number; luminosity: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy   = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r     = 1.5 + Math.random() * 0.6;
      arr.push({
        baseX:  r * Math.sin(phi) * Math.cos(theta),
        baseY:  r * Math.sin(phi) * Math.sin(theta),
        baseZ:  r * Math.cos(phi),
        speed:  0.08 + Math.random() * 0.25,
        offset: Math.random() * Math.PI * 2,
        scale:  0.004 + Math.random() * 0.008,
      });
    }
    return arr;
  }, [count]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.elapsedTime;

    particles.forEach((p, i) => {
      const a = t * p.speed + p.offset;
      dummy.position.set(
        p.baseX * Math.cos(a * 0.25) - p.baseZ * Math.sin(a * 0.25),
        p.baseY + Math.sin(t * p.speed + p.offset) * 0.08,
        p.baseX * Math.sin(a * 0.25) + p.baseZ * Math.cos(a * 0.25)
      );
      dummy.scale.setScalar(p.scale * (0.7 + luminosity * 0.5));
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial color="#6b6b6b" transparent opacity={0.25 + luminosity * 0.3} />
    </instancedMesh>
  );
}

/* ── Constellation ring (milestone) ────────────────────── */
function ConstellationRing({ count }: { count: number }) {
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = (i / count) * Math.PI * 2;
      const r     = 2.2 + Math.sin(theta * 3) * 0.2;
      pos[i * 3]     = r * Math.cos(theta);
      pos[i * 3 + 1] = Math.sin(theta * 2) * 0.4;
      pos[i * 3 + 2] = r * Math.sin(theta);
    }
    return pos;
  }, [count]);

  const ref = useRef<THREE.Points>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.018;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.015}
        color="#6b6b6b"
        transparent
        opacity={0.25}
        sizeAttenuation
      />
    </points>
  );
}

/* ── Satellite icon lat/lng layout ──────────────────────── */
const ICON_POSITIONS: [number, number][] = [
  [ 35,  -60],  // workouts   – upper-left quadrant
  [ 45,   60],  // sleep      – upper-right
  [-20,  -80],  // hydration  – lower-left
  [-30,   40],  // nutrition  – lower-right
  [ 10,  160],  // streaks    – back left
  [-50,  130],  // prs        – back bottom
];

/* ── Main globe group — ALL children rotate together ────── */
function GlobeGroup({
  dataPoints,
  luminosity,
  quality,
}: {
  dataPoints: SphereDataPoint[];
  luminosity: number;
  quality: ReturnType<typeof getShaderQuality>;
}) {
  const groupRef          = useRef<THREE.Group>(null);
  const glassMaterial     = useMemo(() => createGlassMaterial(), []);
  const innerGlowMaterial = useMemo(() => createInnerGlowMaterial(), []);
  const seasonal          = useMemo(() => getSeasonalTheme(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    // Rotate the ENTIRE group — icons move with the sphere
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.04;
    }

    glassMaterial.uniforms.uTime.value          = t;
    glassMaterial.uniforms.uGlowStrength.value  = 0.08 + luminosity * 0.3;
    glassMaterial.uniforms.uGlowColor.value.setRGB(...seasonal.accent);

    innerGlowMaterial.uniforms.uTime.value      = t;
    innerGlowMaterial.uniforms.uIntensity.value  = 0.25 + luminosity * 0.45;
    innerGlowMaterial.uniforms.uColor.value.setRGB(...seasonal.accent);
  });

  return (
    <group ref={groupRef}>
      {/* Glass shell — outer */}
      <mesh material={glassMaterial}>
        <sphereGeometry args={[1, 64, 64]} />
      </mesh>

      {/* Inner volumetric glow */}
      <mesh material={innerGlowMaterial} scale={0.94}>
        <sphereGeometry args={[1, 32, 32]} />
      </mesh>

      {/* Graph-paper grid on sphere */}
      <GlobeGrid radius={1.006} />

      {/* Icon satellites — attached as children, rotate with globe */}
      {dataPoints.map((dp, i) => {
        const [lat, lng] = ICON_POSITIONS[i] ?? [0, i * 60];
        return (
          <SatelliteNode
            key={dp.category}
            dataPoint={dp}
            lat={lat}
            lng={lng}
          />
        );
      })}
    </group>
  );
}

/* ── Full scene ─────────────────────────────────────────── */
interface ProgressSphereProps {
  totalWorkouts: number;
  averageFormScore: number;
  sleepConsistency: number;
  hydrationStreak: number;
  nutritionAdherence: number;
  currentStreak: number;
  personalRecords: number;
  badges: number;
}

function SphereScene(props: ProgressSphereProps) {
  const tier          = usePerformanceTier();
  const particleCount = getParticleCount(tier);
  const quality       = getShaderQuality(tier);

  const dataPoints = useMemo(() =>
    mapUserProgressToSphere({
      totalWorkouts:    props.totalWorkouts,
      averageFormScore: props.averageFormScore,
      sleepConsistency: props.sleepConsistency,
      hydrationStreak:  props.hydrationStreak,
      nutritionAdherence: props.nutritionAdherence,
      currentStreak:    props.currentStreak,
      personalRecords:  props.personalRecords,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.totalWorkouts, props.averageFormScore, props.sleepConsistency,
     props.hydrationStreak, props.nutritionAdherence, props.currentStreak, props.personalRecords]
  );

  const luminosity        = useMemo(() => calculateSphereLuminosity(dataPoints), [dataPoints]);
  const constellationCount = useMemo(() =>
    getMilestoneConstellations(props.totalWorkouts, props.badges),
    [props.totalWorkouts, props.badges]
  );

  return (
    <>
      {/* Warm ambient that fills the scene evenly */}
      <ambientLight intensity={1.2} color="#f7f2ea" />
      {/* Key light from upper-left */}
      <pointLight position={[3, 4, 3]}  intensity={1.4} color="#efe6d8" />
      {/* Fill light from lower-right */}
      <pointLight position={[-2, -1, 2]} intensity={0.6} color="#fdfbf7" />
      {/* Subtle rim from behind */}
      <pointLight position={[0, 0, -4]}  intensity={0.3} color="#e3d5c0" />

      <GlobeGroup dataPoints={dataPoints} luminosity={luminosity} quality={quality} />
      <DustParticles count={particleCount} luminosity={luminosity} />
      {constellationCount > 0 && <ConstellationRing count={constellationCount * 10} />}

      <OrbitControls
        enableZoom
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.45}
        minDistance={2.2}
        maxDistance={5.5}
        autoRotate={false}
      />
    </>
  );
}

export function ProgressSphere(props: ProgressSphereProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      className="w-full aspect-square max-w-sm mx-auto"
    >
      <Canvas
        camera={{ position: [0, 0.5, 3.2], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
        onCreated={({ gl, scene }) => {
          // Force transparent clear so cream background shows through
          gl.setClearColor(0x000000, 0);
          scene.background = null;
        }}
      >
        <Suspense fallback={null}>
          <SphereScene {...props} />
        </Suspense>
      </Canvas>
    </motion.div>
  );
}
