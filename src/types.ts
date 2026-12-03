export type UserRole = 
  | 'SUPER_ADMIN'
  | 'SOCIETY_ADMIN'
  | 'RESIDENT'
  | 'SECURITY_GUARD'
  | 'MAINTENANCE_STAFF'
  | 'ACCOUNTANT'
  | 'FACILITY_MANAGER'
  | 'VISITOR';

export interface Society {
  id: string; // 'nexus-heights' | 'skyline-residency' | 'greenview-enclave'
  name: string;
  code: string;
  city: string;
  state: string;
  address: string;
  buildingsCount: number;
  residentsCount: number;
  devicesCount: number;
  healthScore: number; // 0-100
  status: 'OPERATIONAL' | 'ATTENTION_REQUIRED' | 'MAINTENANCE';
  mode: 'LIVE' | 'DEMO';
  waterStatus: 'OPTIMAL' | 'LEAK_DETECTED' | 'HIGH_CONSUMPTION';
  electricityStatus: 'NORMAL' | 'PEAK_LOAD' | 'SOLAR_ACTIVE';
  securityStatus: 'SECURE' | 'ALERT_ACTIVE' | 'OFFLINE_CAM';
  activeAlertsCount: number;
  gateName: string;
  gateStatus: 'CLOSED' | 'OPEN' | 'HOLD_OPEN' | 'EMERGENCY_LOCKDOWN';
  amenitiesList: string[];
  description?: string;
  imageUrl?: string;
  coordinates?: { lat: number; lng: number };
  stats: {
    waterDailyLiters: number;
    waterTrend: number; // percentage change vs average, e.g. -8 for ↓ 8%
    powerDailyKwh: number;
    powerTrend: number; // percentage change, e.g. -4 for ↓ 4%
    solarDailyKwh: number;
    securityHealthPercent: number;
    deviceHealthPercent: number;
    sustainabilityScore: number;
    maintenanceScore: number;
    activeVisitorsCount: number;
  };
}

export interface UserProfile {
  id: string;
  name: string;
  username?: string;
  email: string;
  role: UserRole;
  societyId?: string; // ID of the society the user belongs to
  assignedSocieties?: string[]; // IDs of societies the user has access to
  flatId?: string;
  flatNumber?: string;
  buildingId?: string;
  avatarUrl: string;
  phone: string;
  designation?: string;
  station?: string;
  createdAt?: string;
  approvalStatus?: 'APPROVED' | 'PENDING' | 'REJECTED';
  lastLoginAt?: string;
}

export interface ESP32Device {
  deviceId: string;
  userId: string;
  userName: string;
  deviceName: string;
  location: string;
  apiKey: string;
  status: 'ONLINE' | 'OFFLINE';
  lastSeen: string | null;
  createdAt: string;
  ipAddress?: string;
  tankConfig: {
    tankHeightCm: number;
    tankCapacityLiters: number;
    sensorOffsetCm?: number;
    turbidityCalibrationSlope?: number;
    turbidityCalibrationIntercept?: number;
    pressureUnit?: 'bar' | 'PSI';
  };
}

export interface ESP32SensorReading {
  id: string;
  deviceId: string;
  timestamp: string;
  // 1. Power (PZEM sensor)
  voltage: number;
  current: number;
  power: number;
  energy: number;
  // 2. Water Usage (Flow sensor)
  flowRate: number;
  totalWater: number;
  // 3. Water Pressure (Pressure sensor)
  pressure: number;
  // 4. Fire Detection (Flame sensor)
  fireDetected: boolean;
  // 5. Water Storage (Ultrasonic sensor)
  distanceCm?: number;
  waterLevel: number;
  waterStoragePercentage: number;
  // 6. Water Quality (Turbidity sensor)
  turbidityRaw: number;
  turbidityVoltage: number;
  turbidityNTU?: number | null;
  waterQualityText?: string;
  source?: 'ESP32_WIFI' | 'TEST_PAYLOAD' | 'MANUAL_DISPATCH';
}

export interface ESP32MonthlyPowerSummary {
  deviceId: string;
  monthLabel: string;
  totalMonthlyKwh: number;
  peakDemandKw: number;
  readingsCount: number;
  averageDailyKwh: number;
  estimatedCostInr: number;
  lastReadingTimestamp: string;
}

export interface Building {
  id: string;
  societyId?: string;
  name: string; // Tower A (Alpha), Tower B (Beta), Tower C (Gamma)
  code: string;
  floors: number;
  totalFlats: number;
  occupiedFlats: number;
  waterConsumptionToday: number; // in Liters
  electricityConsumptionToday: number; // in kWh
  solarGeneratedToday: number; // in kWh
}

export interface OccupantMember {
  id: string;
  name: string;
  relation: 'PRIMARY' | 'SPOUSE' | 'CHILD' | 'PARENT' | 'ROOMMATE' | 'TENANT' | 'RELATIVE' | 'OTHER';
  age: number;
  gender: 'M' | 'F' | 'OTHER';
  occupation?: string;
  phone?: string;
  email?: string;
  bloodGroup?: string;
  kycStatus: 'VERIFIED' | 'PENDING' | 'EXEMPT';
  isSeniorCitizen?: boolean;
  isEmergencyContact?: boolean;
  rfidCardNumber?: string;
  avatarUrl?: string;
  staySince?: string;
}

export interface DomesticStaff {
  id: string;
  name: string;
  role: 'MAID' | 'COOK' | 'DRIVER' | 'NANNY' | 'CARETAKER' | 'GARDENER';
  phone: string;
  passCode: string;
  workingHours: string;
  verifiedKyc: boolean;
  avatarUrl?: string;
}

export interface RegisteredVehicle {
  id: string;
  type: 'CAR_4W' | 'BIKE_2W' | 'EV_4W' | 'EV_2W';
  makeModel: string;
  plateNumber: string;
  parkingSlotNumber: string;
  evChargingActive?: boolean;
  fastTagId?: string;
}

export interface Flat {
  id: string;
  societyId?: string;
  buildingId: string;
  flatNumber: string; // e.g. "A-101"
  floor: number;
  unitType?: '1BHK' | '2BHK' | '3BHK' | '4BHK' | 'PENTHOUSE' | 'STUDIO';
  carpetAreaSqFt?: number;
  ownerName: string;
  ownerPhone?: string;
  ownerEmail?: string;
  residentName: string;
  residentType: 'OWNER' | 'TENANT' | 'VACANT';
  occupantsCount: number;
  occupants?: OccupantMember[];
  domesticStaff?: DomesticStaff[];
  vehicles?: RegisteredVehicle[];
  petInfo?: { count: number; description?: string; vaccinated?: boolean };
  intercomExtension?: string;
  waterUsageToday: number; // Liters
  powerUsageToday: number; // kWh
  outstandingDues: number; // in $ or ₹
  maintenanceStatus: 'PAID' | 'DUE' | 'OVERDUE';
  contactNumber: string;
  emergencyContact?: { name: string; phone: string; relation: string };
  leaseExpiryDate?: string;
  possessionDate?: string;
  smartLockStatus?: 'LOCKED' | 'UNLOCKED' | 'OFFLINE';
}

export interface IoTDevice {
  id: string;
  societyId?: string;
  name: string;
  type: 'WATER_FLOW' | 'WATER_LEVEL' | 'CURRENT' | 'VOLTAGE' | 'CAMERA' | 'SERVO_GATE' | 'ENVIRONMENTAL' | 'SOLAR_INVERTER' | 'PZEM_POWER' | 'MULTI_SENSOR';
  buildingId?: string;
  flatId?: string;
  locationDescription: string;
  controller: 'ESP32_MAIN_TANK' | 'ESP32_POWER_SUB' | 'ESP32_MAIN_GATE' | 'ESP32_FLAT_MONITOR' | 'ESP32_HARSH_NODE';
  status: 'ONLINE' | 'WARNING' | 'OFFLINE';
  ipAddress: string;
  firmwareVersion: string;
  lastTelemetryTime: string;
  batteryLevel?: number; // percentage
  readings: Record<string, number | string | boolean>;
}

export interface WaterTelemetry {
  societyId?: string;
  timestamp: string;
  overheadTankLevel: number; // %
  undergroundTankLevel: number; // %
  mainInflowRate: number; // L/min
  buildingAFlowRate: number;
  buildingBFlowRate: number;
  buildingCFlowRate: number;
  pressureBar: number;
  leakDetected: boolean;
  leakLocation?: string;
  phValue: number;
  tdsPpm: number;
}

export interface PowerTelemetry {
  societyId?: string;
  timestamp: string;
  gridVoltage: number; // Volts
  totalCurrent: number; // Amps
  totalActivePower: number; // kW
  buildingAPower: number;
  buildingBPower: number;
  buildingCPower: number;
  solarGeneration: number; // kW
  powerFactor: number;
  peakLoadWarning: boolean;
}

export interface VisitorLog {
  id: string;
  societyId?: string;
  visitorName: string;
  visitorPhone: string;
  visitorType: 'GUEST' | 'DELIVERY' | 'SERVICE' | 'CAB' | 'UNAUTHORIZED';
  flatNumber: string;
  hostResidentName: string;
  entryTime: string;
  exitTime?: string;
  passCode: string;
  status: 'EXPECTED' | 'APPROVED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'DENIED';
  vehicleNumber?: string;
  faceMatchScore?: number; // 0 - 100%
  photoUrl?: string;
  validFrom?: string; // ISO string
  validUntil?: string; // ISO string
  durationHours?: number;
  qrToken?: string;
}

export type AlertCategory = 
  | 'SOLAR_MICROGRID'
  | 'GARDEN_IRRIGATION'
  | 'BIO_LAKE_RWH'
  | 'HVAC_ENERGY'
  | 'ACOUSTIC_WATER'
  | 'ANPR_GATE_SECURITY'
  | 'ELEVATOR_IOT'
  | 'USER_GOVERNANCE'
  | 'BILLING_PAYMENTS'
  | 'GENERAL';

export interface SecurityAlert {
  id: string;
  societyId?: string;
  title: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  type: 'UNAUTHORIZED_ENTRY' | 'SUSPICIOUS_MOTION' | 'LEAK_ALERT' | 'POWER_SURGE' | 'DEVICE_OFFLINE' | 'EMERGENCY_BUTTON' | 'SYSTEM_INSPECTION' | 'NEW_ACCOUNT_APPROVAL' | 'LOGIN_AUDIT' | 'ROLE_CHANGE' | 'SOLAR_INVERTER' | 'IRRIGATION_EVENT' | 'LAKE_TELEMETRY' | 'HVAC_CHILLER' | 'ELEVATOR_FAULT' | 'PAYMENT_OVERDUE' | 'NEW_INVOICE_GENERATED' | 'PAYMENT_RECEIVED';
  category?: AlertCategory;
  location: string;
  timestamp: string;
  resolved: boolean;
  resolvedBy?: string;
  details: string;
  iotDeviceId?: string;
  telemetryMetric?: {
    label: string;
    value: string | number;
    unit?: string;
    normalRange?: string;
  };
  targetUserId?: string;
  targetUserEmail?: string;
  targetRole?: UserRole;
  targetFlatNumber?: string;
}

export interface Complaint {
  id: string;
  societyId?: string;
  flatNumber: string;
  residentName: string;
  category: 'PLUMBING' | 'ELECTRICAL' | 'SECURITY' | 'ELEVATOR' | 'CLEANLINESS' | 'NOISE' | 'OTHER';
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  createdAt: string;
  assignedStaff?: string;
}

export interface PaymentInvoice {
  id: string;
  societyId?: string;
  invoiceNumber: string;
  flatNumber: string;
  residentName: string;
  title: string;
  amount: number;
  dueDate: string;
  status: 'PAID' | 'UNPAID' | 'OVERDUE';
  paymentDate?: string;
  paymentMethod?: 'UPI' | 'CREDIT_CARD' | 'NET_BANKING' | 'AUTO_DEBIT';
  breakdown: {
    maintenanceFee: number;
    waterCharges: number;
    electricityCharges: number;
    parkingFee: number;
    penalties?: number;
  };
}

export interface AmenityBooking {
  id: string;
  societyId?: string;
  amenityName: string;
  flatNumber: string;
  residentName: string;
  date: string;
  timeSlot: string;
  status: 'CONFIRMED' | 'PENDING' | 'CANCELLED';
  amountPaid: number;
}

export interface DigitalTwinObject {
  id: string;
  societyId?: string;
  name: string;
  type: 'BUILDING' | 'FLAT' | 'WATER_TANK' | 'RAINWATER_HARVESTING' | 'PIPE' | 'POWER_SUBSTATION' | 'SECURITY_GATE' | 'CAMERA' | 'PARKING' | 'SOLAR_ROOF' | 'SOLAR_ARRAY' | 'SOCIETY_NODE';
  position: [number, number, number];
  buildingId?: string;
  flatNumber?: string;
  status: 'NORMAL' | 'WARNING' | 'CRITICAL' | 'MAINTENANCE';
  metricsSummary: string;
}

export interface RemoteCameraStream {
  id: string;
  societyId?: string;
  name: string;
  location: string;
  streamType: 'LOCAL' | 'REMOTE_WEBRTC' | 'SNAPSHOT_FEED' | 'DEMO_RTSP' | 'IP_CAMERA' | 'HLS';
  status: 'ONLINE' | 'OFFLINE' | 'CONNECTING' | 'WAITING_DEVICE';
  peerSessionId?: string;
  lastActive?: string;
  assignedTower: string;
  streamUrl?: string;
  latestFrame?: string;
  ipEndpoint?: string;
  port?: number;
  protocol?: 'HTTP_MJPEG' | 'RTSP_OVER_WS' | 'HLS' | 'SNAPSHOT_POLL';
  fps?: number;
  resolution?: string;
  motionDetection?: boolean;
}

export interface IPCameraConfig {
  id: string;
  societyId?: string;
  name: string;
  tower: string;
  location: string;
  ipEndpoint: string;
  protocol: 'HTTP_MJPEG' | 'RTSP_OVER_WS' | 'HLS' | 'SNAPSHOT_POLL';
  streamUrl: string;
  fallbackMockStream?: string;
  resolution: string;
  fps: number;
  aiFeatures: string[];
}

export interface SecurityGalleryItem {
  id: string;
  societyId?: string;
  imageSrc: string;
  timestamp: string;
  matchResult: 'VERIFIED' | 'DENIED' | 'MANUAL_CAPTURE' | 'MOTION_TRIGGER';
  visitorName?: string;
  flatNumber?: string;
  sourceCamera?: string;
  sourceTower?: string;
  confidenceScore?: number;
  tags?: string[];
  createdAt?: string;
}

export interface AICopilotAction {
  id: string;
  label: string;
  type: 
    | 'NAVIGATE_TAB'
    | 'SELECT_TWIN_OBJECT'
    | 'VIEW_BUILDING'
    | 'INSPECT_LEAK'
    | 'OPEN_GATE'
    | 'CLOSE_GATE'
    | 'VIEW_VISITOR'
    | 'CREATE_MAINTENANCE_TASK'
    | 'BOOK_AMENITY'
    | 'VIEW_POWER'
    | 'VIEW_WATER'
    | 'RESOLVE_ALERT';
  tab?: string;
  twinObjectId?: string;
  buildingId?: string;
  buildingName?: string;
  visitorId?: string;
  leakLocation?: string;
  requiresConfirmation?: boolean;
  confirmationPrompt?: string;
  payload?: any;
}

export interface AICopilotMessage {
  id: string;
  sender: 'USER' | 'AI';
  text: string;
  timestamp: string;
  chartData?: any;
  chartType?: 'BAR' | 'AREA' | 'PIE';
  dataSource?: {
    type: 'LIVE' | 'DEMO' | 'HYBRID';
    label: string;
    details?: string;
  };
  actions?: AICopilotAction[];
  actionButton?: {
    label: string;
    actionType: 'RESOLVE_ALERT' | 'OPEN_GATE' | 'PUMP_OVERRIDE' | 'GENERATE_REPORT';
  };
  insights?: string[];
  pendingConfirmation?: {
    action: AICopilotAction;
    status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  };
}

export type ParkingSlotType = 'RESIDENT' | 'VISITOR' | 'EV_CHARGING' | 'HANDICAPPED';
export type ParkingSlotStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE';

export interface ParkingSlot {
  id: string; // e.g. "slot-v-01", "slot-a-01"
  societyId?: string;
  slotNumber: string; // "V-01", "A-01", "EV-01"
  zone: 'SURFACE_VISITOR' | 'PODIUM_A' | 'PODIUM_B' | 'BASEMENT_B1';
  zoneLabel: string;
  type: ParkingSlotType;
  status: ParkingSlotStatus;
  assignedFlat?: string;
  assignedResident?: string;
  occupiedByVehicle?: string;
  occupiedByVisitorName?: string;
  occupiedByVisitorPhone?: string;
  visitorPassCode?: string;
  visitorLogId?: string;
  evChargingStatus?: 'IDLE' | 'CHARGING' | 'COMPLETE' | 'DISCONNECTED';
  evPowerKw?: number;
  lastStatusChange?: string;
  digitalTwinPosition?: [number, number, number];
  sensorNodeId?: string;
}

export interface ParkingTelemetrySummary {
  totalSpaces: number;
  available: number;
  occupied: number;
  reserved: number;
  maintenance: number;
  visitorSpaces: number;
  visitorAvailable: number;
  visitorOccupied: number;
  evSpaces: number;
  evAvailable: number;
  evCharging: number;
}

// 4-Flat ESP32 Sensor Telemetry & Multi-Flat Mapping
export * from './types/sensorReadings';
