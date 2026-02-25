import type { EnergyOutput, EnergyZone } from '@/types';

interface EnergyInputs {
  sleepScore: number;
  lastWorkoutStrain: number;
  hydrationPct: number;
  nutritionAdherence: number;
}

export function calculateEnergy(inputs: EnergyInputs): EnergyOutput {
  const { sleepScore, lastWorkoutStrain, hydrationPct, nutritionAdherence } = inputs;

  const sleepComponent = sleepScore * 0.35;
  const recoveryComponent = Math.max(0, (100 - lastWorkoutStrain)) * 0.25;
  const hydrationComponent = hydrationPct * 100 * 0.2;
  const nutritionComponent = nutritionAdherence * 0.2;

  const raw = sleepComponent + recoveryComponent + hydrationComponent + nutritionComponent;
  const score = Math.max(0, Math.min(100, Math.round(raw)));

  let zone: EnergyZone;
  let recommendation: string;

  if (score >= 70) {
    zone = 'green';
    recommendation = 'Great energy! You are ready for a high-intensity session.';
  } else if (score >= 40) {
    zone = 'yellow';
    recommendation = 'Moderate energy. Consider a lighter workout or focus on technique.';
  } else {
    zone = 'red';
    recommendation = 'Low energy detected. Prioritize rest, hydration, and recovery today.';
  }

  return { score, zone, recommendation };
}

export function getEnergyColor(zone: EnergyZone): string {
  switch (zone) {
    case 'green': return 'var(--energy-green)';
    case 'yellow': return 'var(--energy-yellow)';
    case 'red': return 'var(--energy-red)';
  }
}
