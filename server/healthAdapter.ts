/**
 * Health platform abstraction layer.
 * Stubs for Apple Health / Google Fit integration.
 * To be implemented via Capacitor plugins when building native.
 */

export interface HealthDataPoint {
  type: 'steps' | 'heart_rate' | 'sleep' | 'calories' | 'weight';
  value: number;
  unit: string;
  timestamp: string;
  source: 'apple_health' | 'google_fit' | 'manual';
}

export interface HealthAdapter {
  isAvailable(): Promise<boolean>;
  requestPermissions(): Promise<boolean>;
  getSteps(date: string): Promise<number>;
  getHeartRate(date: string): Promise<HealthDataPoint[]>;
  getSleep(date: string): Promise<{ hours: number; quality: number } | null>;
  getCaloriesBurned(date: string): Promise<number>;
  syncData(): Promise<HealthDataPoint[]>;
}

export class StubHealthAdapter implements HealthAdapter {
  async isAvailable() {
    return false;
  }

  async requestPermissions() {
    return false;
  }

  async getSteps() {
    return 0;
  }

  async getHeartRate() {
    return [] as HealthDataPoint[];
  }

  async getSleep() {
    return null;
  }

  async getCaloriesBurned() {
    return 0;
  }

  async syncData() {
    return [] as HealthDataPoint[];
  }
}

let adapter: HealthAdapter = new StubHealthAdapter();

export function setHealthAdapter(newAdapter: HealthAdapter) {
  adapter = newAdapter;
}

export function getHealthAdapter(): HealthAdapter {
  return adapter;
}
