'use client';

import { useRef, useEffect, useMemo, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePerformanceTier, getParticleCount } from '@/lib/utils/usePerformanceTier';

interface SandTransitionProps {
  trigger: string | number | boolean;
  className?: string;
  width?: number;
  height?: number;
}

function SandParticles({ trigger, count }: { trigger: string | number | boolean; count: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  const progressRef = useRef(0);
  const isAnimating = useRef(false);
  const prevTrigger = useRef(trigger);

  const { positions, randomness, targets } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const rand = new Float32Array(count);
    const tgt = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 4;
      const y = (Math.random() - 0.5) * 4;
      const z = (Math.random() - 0.5) * 0.5;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      tgt[i * 3] = (Math.random() - 0.5) * 4;
      tgt[i * 3 + 1] = (Math.random() - 0.5) * 4;
      tgt[i * 3 + 2] = (Math.random() - 0.5) * 0.5;

      rand[i] = Math.random();
    }

    return { positions: pos, randomness: rand, targets: tgt };
  }, [count]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
      },
      vertexShader: `
        attribute float aRandomness;
        uniform float uTime;
        uniform float uProgress;
        varying float vAlpha;

        void main() {
          float t = uProgress;
          float spread = sin(t * 3.14159) * aRandomness * 1.5;

          vec3 pos = position;
          pos.x += cos(uTime * 2.0 + position.y * 3.0) * spread * 0.3;
          pos.y += sin(uTime * 2.0 + position.x * 3.0) * spread * 0.3;
          pos += normalize(position) * spread;

          vAlpha = 1.0 - sin(t * 3.14159) * 0.6;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = max(1.0, 2.0 * (1.0 / -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float alpha = smoothstep(0.5, 0.0, dist) * vAlpha * 0.4;
          gl_FragColor = vec4(vec3(0.6), alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  useEffect(() => {
    if (prevTrigger.current !== trigger) {
      isAnimating.current = true;
      progressRef.current = 0;
      prevTrigger.current = trigger;
    }
  }, [trigger]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    material.uniforms.uTime.value = state.clock.elapsedTime;

    if (isAnimating.current) {
      progressRef.current = Math.min(1, progressRef.current + delta * 1.5);
      material.uniforms.uProgress.value = progressRef.current;

      if (progressRef.current >= 1) {
        isAnimating.current = false;
        progressRef.current = 0;
        material.uniforms.uProgress.value = 0;
      }
    }
  });

  return (
    <points ref={pointsRef} material={material}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aRandomness" args={[randomness, 1]} />
      </bufferGeometry>
    </points>
  );
}

function CSSFallback({ trigger }: { trigger: string | number | boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.classList.remove('animate-sand-burst');
    void ref.current.offsetWidth;
    ref.current.classList.add('animate-sand-burst');
  }, [trigger]);

  return (
    <div ref={ref} className="absolute inset-0 pointer-events-none overflow-hidden">
      <style>{`
        @keyframes sand-burst {
          0% { opacity: 0; transform: scale(0.8); }
          30% { opacity: 0.3; transform: scale(1.1); }
          100% { opacity: 0; transform: scale(1.3); }
        }
        .animate-sand-burst {
          animation: sand-burst 0.6s ease-out;
        }
      `}</style>
      <div className="absolute inset-0 bg-white/3 rounded-lg" />
    </div>
  );
}

export function SandTransition({
  trigger,
  className = '',
  width = 200,
  height = 200,
}: SandTransitionProps) {
  const tier = usePerformanceTier();

  if (tier === 'low') {
    return (
      <div className={`relative ${className}`} style={{ width, height }}>
        <CSSFallback trigger={trigger} />
      </div>
    );
  }

  const count = Math.floor(getParticleCount(tier) * 0.5);

  return (
    <div className={`pointer-events-none ${className}`} style={{ width, height }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <SandParticles trigger={trigger} count={count} />
      </Canvas>
    </div>
  );
}
