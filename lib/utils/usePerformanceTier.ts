'use client';

import { useState, useEffect } from 'react';
import type { PerformanceTier } from '@/types';

function detectTier(): PerformanceTier {
  if (typeof window === 'undefined') return 'medium';

  const nav = navigator as Navigator & { deviceMemory?: number; hardwareConcurrency?: number };
  const memory = nav.deviceMemory ?? 4;
  const cores = nav.hardwareConcurrency ?? 4;

  const connection = (nav as Navigator & { connection?: { effectiveType?: string } }).connection;
  const slowNetwork = connection?.effectiveType === '2g' || connection?.effectiveType === 'slow-2g';

  if (memory <= 2 || cores <= 2 || slowNetwork) return 'low';
  if (memory >= 8 && cores >= 6) return 'high';
  return 'medium';
}

let gpuTierCache: PerformanceTier | null = null;

async function detectGPUTier(): Promise<PerformanceTier> {
  if (gpuTierCache) return gpuTierCache;
  if (typeof window === 'undefined') return 'medium';

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return 'low';

    const debugInfo = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = (gl as WebGLRenderingContext).getParameter(debugInfo.UNMASKED_RENDERER_WEBGL).toLowerCase();
      const lowEndPatterns = ['mali-4', 'adreno 3', 'sgx', 'intel hd 4', 'swiftshader'];
      if (lowEndPatterns.some(p => renderer.includes(p))) {
        gpuTierCache = 'low';
        return 'low';
      }
      const highEndPatterns = ['nvidia', 'radeon rx', 'apple gpu', 'adreno 7', 'mali-g7'];
      if (highEndPatterns.some(p => renderer.includes(p))) {
        gpuTierCache = 'high';
        return 'high';
      }
    }
  } catch {
    // GPU detection failed
  }

  gpuTierCache = 'medium';
  return 'medium';
}

export function usePerformanceTier(): PerformanceTier {
  const [tier, setTier] = useState<PerformanceTier>(() => detectTier());

  useEffect(() => {
    const cpuTier = detectTier();

    detectGPUTier().then(gpuTier => {
      const tiers: PerformanceTier[] = [cpuTier, gpuTier];
      if (tiers.includes('low')) setTier('low');
      else if (tiers.every(t => t === 'high')) setTier('high');
      else setTier('medium');
    });
  }, []);

  return tier;
}

export function getParticleCount(tier: PerformanceTier): number {
  switch (tier) {
    case 'low': return 50;
    case 'medium': return 200;
    case 'high': return 500;
  }
}

export function getShaderQuality(tier: PerformanceTier) {
  return {
    samples: tier === 'high' ? 64 : tier === 'medium' ? 32 : 16,
    bloom: tier !== 'low',
    dithering: tier !== 'low',
    particleShadows: tier === 'high',
  };
}
