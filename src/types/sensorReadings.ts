/**
 * Type definitions for ESP32 sensor telemetry, multi-flat mapping, and connection states.
 */

export interface ESP32SensorData {
  deviceId: string;
  flatId?: string;
  current: number | null;
  energy: number | null;
  totalEnergyKWh?: number | null;
  fireDetected: boolean | null;
  flowRate: number | null;
  flowRateLPM?: number | null;
  power: number | null;
  powerKW?: number | null;
  pressureBar: number | null;
  pressureRaw?: number | null;
  pressureVoltage?: number | null;
  rawADC?: number | null;
  sensorVoltage?: number | null;
  tankCapacityLiters?: number | null;
  totalWater?: number | null;
  totalWaterConsumed?: number | null;
  totalWaterConsumedLiters?: number | null;
  ultrasonicDistance?: number | null;
  voltage: number | null;
  waterHeight?: number | null;
  waterQuality: string | null;
  waterStoragePercentage: number | null;
  waterStorageLiters?: number | null;
  waterVolumeLiters: number | null;
  waterVolumeM3?: number | null;
  [key: string]: unknown;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export type SensorAssignedCategory = 'FIRE' | 'WATER' | 'PRESSURE' | 'ELECTRICITY';

export interface FlatSensorInfo {
  id: string; // 'flat-101', 'flat-102', 'flat-201', 'flat-202'
  name: string; // 'Flat 101', etc.
  unit: string;
  floor: string;
  assignedCategory: SensorAssignedCategory;
  assignedCategoryLabel: string;
  description: string;
}

/**
 * Predefined 4 Flats configuration with exact sensor assignments:
 * - Flat 101: Fire = Real, Water = 0, Pressure = 0, Electricity = 0
 * - Flat 102: Fire = 0, Water = Real, Pressure = 0, Electricity = 0
 * - Flat 201: Fire = 0, Water = 0, Pressure = Real, Electricity = 0
 * - Flat 202: Fire = 0, Water = 0, Pressure = 0, Electricity = Real
 */
export const FLATS_SENSOR_CONFIG: FlatSensorInfo[] = [
  {
    id: 'flat-101',
    name: 'Flat 101',
    unit: 'Unit 101',
    floor: '1st Floor',
    assignedCategory: 'FIRE',
    assignedCategoryLabel: 'Fire Safety Monitoring',
    description: 'Assigned to Fire Safety. Displays real Firebase fire detection telemetry.',
  },
  {
    id: 'flat-102',
    name: 'Flat 102',
    unit: 'Unit 102',
    floor: '1st Floor',
    assignedCategory: 'WATER',
    assignedCategoryLabel: 'Water Monitoring',
    description: 'Assigned to Water Monitoring. Displays real Firebase flow & tank storage telemetry.',
  },
  {
    id: 'flat-201',
    name: 'Flat 201',
    unit: 'Unit 201',
    floor: '2nd Floor',
    assignedCategory: 'PRESSURE',
    assignedCategoryLabel: 'Pressure Monitoring',
    description: 'Assigned to Pressure Monitoring. Displays real Firebase line pressure telemetry.',
  },
  {
    id: 'flat-202',
    name: 'Flat 202',
    unit: 'Unit 202',
    floor: '2nd Floor',
    assignedCategory: 'ELECTRICITY',
    assignedCategoryLabel: 'Electricity Monitoring',
    description: 'Assigned to Electricity Monitoring. Displays real Firebase power & energy telemetry.',
  },
];

/**
 * Generates an all-zero sensor data object.
 */
export function getZeroSensorData(flatId: string, flatName: string): ESP32SensorData {
  return {
    deviceId: `${flatName.toUpperCase().replace(/\s+/g, '-')}`,
    flatId,
    current: 0,
    energy: 0,
    totalEnergyKWh: 0,
    fireDetected: false,
    flowRate: 0,
    flowRateLPM: 0,
    power: 0,
    powerKW: 0,
    pressureBar: 0,
    pressureRaw: 0,
    pressureVoltage: 0,
    rawADC: 0,
    sensorVoltage: 0,
    tankCapacityLiters: 0,
    totalWater: 0,
    totalWaterConsumed: 0,
    totalWaterConsumedLiters: 0,
    ultrasonicDistance: 0,
    voltage: 0,
    waterHeight: 0,
    waterQuality: 'Normal (0.0)',
    waterStoragePercentage: 0,
    waterStorageLiters: 0,
    waterVolumeLiters: 0,
    waterVolumeM3: 0,
  };
}

/**
 * Normalizes live sensor payload from ESP32 Firebase Realtime Database.
 * Accurately extracts nested structures like `tank`, `pressure`, `turbidity`,
 * and handles all known firmware field name variants.
 */
export function normalizeESP32Data(
  rawInput: Record<string, unknown> | null | undefined
): ESP32SensorData | null {
  if (!rawInput) return null;

  // If input is root tree with /devices, extract device payload
  let raw = rawInput;
  if (raw.devices && typeof raw.devices === 'object') {
    const devicesObj = raw.devices as Record<string, unknown>;
    const targetKey = devicesObj['ESP32-001'] ? 'ESP32-001' : Object.keys(devicesObj)[0];
    if (targetKey && typeof devicesObj[targetKey] === 'object') {
      raw = { ...(devicesObj[targetKey] as Record<string, unknown>), _rootTree: rawInput };
    }
  }

  // 1. Fire status
  const fireDetected = typeof raw.fireDetected === 'boolean' ? raw.fireDetected : false;

  // 2. Flow rate (L/min)
  const flowRate =
    (typeof raw.flowRateLMin === 'number' ? raw.flowRateLMin : null) ??
    (typeof raw.flowRateLPM === 'number' ? raw.flowRateLPM : null) ??
    (typeof raw.flowRate === 'number' ? raw.flowRate : null) ??
    (typeof raw.flow_rate === 'number' ? (raw.flow_rate as number) : null) ??
    0;

  // 3. Water total consumption (Liters)
  const totalWater =
    (typeof raw.waterUsageLiters === 'number' ? raw.waterUsageLiters : null) ??
    (typeof raw.totalWaterConsumedLiters === 'number' ? raw.totalWaterConsumedLiters : null) ??
    (typeof raw.totalWaterConsumed === 'number' ? raw.totalWaterConsumed : null) ??
    (typeof raw.totalWater === 'number' ? raw.totalWater : null) ??
    (typeof raw.total_water === 'number' ? (raw.total_water as number) : null) ??
    0;

  // 4. Tank object
  const tankObj =
    raw.tank && typeof raw.tank === 'object' ? (raw.tank as Record<string, unknown>) : null;

  const waterStoragePercentage =
    tankObj && typeof tankObj.storagePercentage === 'number'
      ? tankObj.storagePercentage >= 0
        ? tankObj.storagePercentage
        : 0
      : typeof raw.waterStoragePercentage === 'number'
      ? raw.waterStoragePercentage >= 0
        ? raw.waterStoragePercentage
        : 0
      : 0;

  const waterVolumeLiters =
    tankObj && typeof tankObj.storageLiters === 'number'
      ? tankObj.storageLiters >= 0
        ? tankObj.storageLiters
        : 0
      : typeof raw.waterStorageLiters === 'number'
      ? raw.waterStorageLiters >= 0
        ? raw.waterStorageLiters
        : 0
      : typeof raw.waterVolumeLiters === 'number'
      ? raw.waterVolumeLiters >= 0
        ? raw.waterVolumeLiters
        : 0
      : 0;

  const tankCapacityLiters =
    tankObj && typeof tankObj.capacityLiters === 'number'
      ? tankObj.capacityLiters
      : typeof raw.tankCapacityLiters === 'number'
      ? raw.tankCapacityLiters
      : 1000;

  const waterVolumeM3 = waterVolumeLiters > 0 ? waterVolumeLiters / 1000 : 0;

  // 5. Water Quality
  const waterQuality =
    typeof raw.waterQuality === 'string'
      ? raw.waterQuality
      : typeof raw.turbidity === 'object' && raw.turbidity !== null
      ? 'Clean'
      : 'Normal (0.0)';

  // 6. Pressure (bar)
  const pressureObj =
    raw.pressure && typeof raw.pressure === 'object'
      ? (raw.pressure as Record<string, unknown>)
      : null;

  let pressureBar = 0;
  if (typeof raw.pressureBar === 'number') {
    pressureBar = raw.pressureBar;
  } else if (typeof raw.pressure === 'number') {
    pressureBar = raw.pressure;
  } else if (pressureObj && typeof pressureObj.pressureBar === 'number') {
    pressureBar = pressureObj.pressureBar;
  } else if (pressureObj && typeof pressureObj.bar === 'number') {
    pressureBar = pressureObj.bar;
  } else if (pressureObj && typeof pressureObj.pressure === 'number') {
    pressureBar = pressureObj.pressure;
  } else if (pressureObj && typeof pressureObj.voltageMilliVolts === 'number') {
    const v = pressureObj.voltageMilliVolts / 1000;
    pressureBar = Math.max(0, parseFloat((((v - 0.5) / 4.0) * 10).toFixed(3)));
  } else if (pressureObj && typeof pressureObj.rawVoltageMV === 'number') {
    const v = pressureObj.rawVoltageMV / 1000;
    pressureBar = Math.max(0, parseFloat((((v - 0.5) / 4.0) * 10).toFixed(3)));
  } else if (pressureObj && typeof pressureObj.adcVoltage === 'number') {
    pressureBar = Math.max(0, parseFloat((((pressureObj.adcVoltage - 0.5) / 4.0) * 10).toFixed(3)));
  }

  const sensorVoltage =
    pressureObj && typeof pressureObj.voltageMilliVolts === 'number'
      ? pressureObj.voltageMilliVolts / 1000
      : pressureObj && typeof pressureObj.rawVoltageMV === 'number'
      ? pressureObj.rawVoltageMV / 1000
      : pressureObj && typeof pressureObj.adcVoltage === 'number'
      ? pressureObj.adcVoltage
      : 0;

  const rawADC =
    pressureObj && typeof pressureObj.rawADC === 'number'
      ? pressureObj.rawADC
      : typeof raw.rawADC === 'number'
      ? raw.rawADC
      : 0;

  // 7. Electrical Power & Energy
  const power =
    typeof raw.livePowerWatts === 'number'
      ? raw.livePowerWatts
      : typeof raw.power === 'number'
      ? raw.power
      : typeof raw.powerKW === 'number'
      ? raw.powerKW * 1000
      : 0;

  const powerKW = typeof raw.powerKW === 'number' ? raw.powerKW : power / 1000;

  const energy =
    typeof raw.totalPowerKWh === 'number'
      ? raw.totalPowerKWh
      : typeof raw.totalEnergyKWh === 'number'
      ? raw.totalEnergyKWh
      : typeof raw.energy === 'number'
      ? raw.energy
      : 0;

  return {
    ...raw,
    deviceId: (raw.deviceId as string) || 'ESP32-001',
    fireDetected,
    flowRate,
    flowRateLPM: flowRate,
    totalWater,
    totalWaterConsumed: totalWater,
    totalWaterConsumedLiters: totalWater,
    waterStoragePercentage,
    waterStorageLiters: waterVolumeLiters,
    waterVolumeLiters,
    waterVolumeM3,
    tankCapacityLiters,
    waterQuality,
    pressureBar,
    power,
    powerKW,
    energy,
    totalEnergyKWh: energy,
    current: typeof raw.current === 'number' ? raw.current : 0,
    voltage: typeof raw.voltage === 'number' ? raw.voltage : 0,
    rawADC: pressureObj && typeof pressureObj.rawADC === 'number' ? pressureObj.rawADC : 0,
    sensorVoltage:
      pressureObj && typeof pressureObj.adcVoltage === 'number' ? pressureObj.adcVoltage : 0,
  };
}

/**
 * EXACT FLAT-TO-SENSOR MAPPING FUNCTION
 *
 * Implements the user's required exact specification:
 * - Flat 101: Fire = real Firebase readings, Water = 0, Pressure = 0, Electricity = 0
 * - Flat 102: Fire = 0, Water = real Firebase readings, Pressure = 0, Electricity = 0
 * - Flat 201: Fire = 0, Water = 0, Pressure = real Firebase readings, Electricity = 0
 * - Flat 202: Fire = 0, Water = 0, Pressure = 0, Electricity = real Firebase readings
 *
 * All four flats display all four sensor cards.
 * Non-assigned categories strictly remain zero in the frontend presentation.
 */
export function buildFlatMappedTelemetry(
  flatId: string,
  liveData: ESP32SensorData | null
): ESP32SensorData {
  const baseZero: ESP32SensorData = {
    deviceId: 'ESP32-001',
    flatId,
    current: 0,
    energy: 0,
    totalEnergyKWh: 0,
    fireDetected: false,
    flowRate: 0,
    flowRateLPM: 0,
    power: 0,
    powerKW: 0,
    pressureBar: 0,
    pressureRaw: 0,
    pressureVoltage: 0,
    rawADC: 0,
    sensorVoltage: 0,
    tankCapacityLiters: 0,
    totalWater: 0,
    totalWaterConsumed: 0,
    totalWaterConsumedLiters: 0,
    ultrasonicDistance: 0,
    voltage: 0,
    waterHeight: 0,
    waterQuality: 'Normal (0.0)',
    waterStoragePercentage: 0,
    waterStorageLiters: 0,
    waterVolumeLiters: 0,
    waterVolumeM3: 0,
  };

  if (!liveData) {
    return baseZero;
  }

  switch (flatId) {
    case 'flat-101':
      // Flat 101: Fire = real Firebase readings, others 0
      return {
        ...baseZero,
        fireDetected: liveData.fireDetected ?? false,
      };

    case 'flat-102':
      // Flat 102: Water = real Firebase readings, others 0
      return {
        ...baseZero,
        flowRate: liveData.flowRate ?? 0,
        flowRateLPM: liveData.flowRateLPM ?? 0,
        totalWater: liveData.totalWater ?? 0,
        totalWaterConsumed: liveData.totalWaterConsumed ?? 0,
        totalWaterConsumedLiters: liveData.totalWaterConsumedLiters ?? 0,
        tankCapacityLiters: liveData.tankCapacityLiters ?? 0,
        waterStoragePercentage: liveData.waterStoragePercentage ?? 0,
        waterVolumeLiters: liveData.waterVolumeLiters ?? 0,
        waterStorageLiters: liveData.waterStorageLiters ?? 0,
        waterVolumeM3: liveData.waterVolumeM3 ?? 0,
        waterQuality: liveData.waterQuality ?? 'Clean',
      };

    case 'flat-201':
      // Flat 201: Pressure = real Firebase readings, others 0
      return {
        ...baseZero,
        pressureBar: liveData.pressureBar ?? 0,
        pressureRaw: liveData.pressureRaw ?? 0,
        pressureVoltage: liveData.pressureVoltage ?? 0,
        rawADC: liveData.rawADC ?? 0,
        sensorVoltage: liveData.sensorVoltage ?? 0,
      };

    case 'flat-202':
      // Flat 202: Electricity = real Firebase readings, others 0
      return {
        ...baseZero,
        power: liveData.power ?? 0,
        powerKW: liveData.powerKW ?? 0,
        energy: liveData.energy ?? 0,
        totalEnergyKWh: liveData.totalEnergyKWh ?? 0,
        current: liveData.current ?? 0,
        voltage: liveData.voltage ?? 0,
      };

    default:
      return baseZero;
  }
}
