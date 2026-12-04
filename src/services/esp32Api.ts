import { apiUrl } from '../platform/apiBase';
import { ESP32Device, ESP32SensorReading, ESP32MonthlyPowerSummary } from '../types';

export interface ESP32LatestResponse {
  success: boolean;
  device: ESP32Device & {
    isLive: boolean;
    secondsAgo: number | null;
  };
  latestReading: ESP32SensorReading | null;
  isSimulationActive?: boolean;
}

export interface ESP32HistoryResponse {
  success: boolean;
  deviceId: string;
  totalCount: number;
  returnedCount: number;
  history: ESP32SensorReading[];
}

export async function fetchLatestEsp32Reading(
  deviceId: string = 'ESP32-HARSH-001'
): Promise<ESP32LatestResponse | null> {
  try {
    const res = await fetch(apiUrl(`/api/esp32/latest/${deviceId}`));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Error fetching latest ESP32 reading:', err);
    return null;
  }
}

export async function fetchEsp32History(
  deviceId: string = 'ESP32-HARSH-001',
  limit: number = 100
): Promise<ESP32HistoryResponse | null> {
  try {
    const res = await fetch(apiUrl(`/api/esp32/history/${deviceId}?limit=${limit}`));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Error fetching ESP32 history:', err);
    return null;
  }
}

export async function fetchEsp32MonthlyPower(
  deviceId: string = 'ESP32-HARSH-001'
): Promise<ESP32MonthlyPowerSummary | null> {
  try {
    const res = await fetch(apiUrl(`/api/esp32/monthly-power/${deviceId}`));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Error fetching ESP32 monthly power summary:', err);
    return null;
  }
}

export async function fetchEsp32TankConfig(
  deviceId: string = 'ESP32-HARSH-001'
) {
  try {
    const res = await fetch(apiUrl(`/api/esp32/tank-config/${deviceId}`));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Error fetching tank config:', err);
    return null;
  }
}

export async function updateEsp32TankConfig(params: {
  deviceId?: string;
  tankHeightCm?: number;
  tankCapacityLiters?: number;
  sensorOffsetCm?: number;
  turbiditySlope?: number;
  turbidityIntercept?: number;
  pressureUnit?: 'bar' | 'PSI';
}) {
  try {
    const res = await fetch(apiUrl('/api/esp32/tank-config'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Error updating tank config:', err);
    return null;
  }
}

export async function sendTestEsp32Reading(payload: Partial<ESP32SensorReading>) {
  try {
    const res = await fetch(apiUrl('/api/esp32/test-reading'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Error sending test ESP32 reading:', err);
    return null;
  }
}

export async function fetchLivePackets() {
  try {
    const res = await fetch(apiUrl('/api/esp32/live-packets'));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Error fetching live telemetry packets:', err);
    return null;
  }
}

export async function toggleTelemetrySimulation(enabled: boolean, intervalMs: number = 2500) {
  try {
    const res = await fetch(apiUrl('/api/esp32/simulate-feed'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled, intervalMs }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Error toggling telemetry simulation:', err);
    return null;
  }
}

