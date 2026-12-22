export type VehicleBrand = 'Toyota' | 'Kia' | 'Hyundai';
export type VehicleModel = 'Hiace' | 'Hilux' | 'Corolla' | 'Land Cruiser' | 'Cerato' | 'Elantra';
export type VehicleCategoryKey = 'hiace' | 'hilux' | 'corolla' | 'landcruiser' | 'kia' | 'hyundai';

export type EngineType =
  | '2KD-FTV'
  | '1KD-FTV'
  | '1GD-FTV'
  | '2TR-FE'
  | '1ZR-FE'
  | '2ZR-FE'
  | '1VD-FTV'
  | '1UR-FE'
  | 'GDI';

export type FuelType = 'diesel' | 'petrol';
export type AdapterType = 'mock' | 'elm327' | 'j2534';
export type SeverityLevel = 'خطير' | 'متوسط' | 'بسيط';
export type VerificationStatus = 'مؤكد' | 'غير مؤكد - يحتاج مراجعة مهندس';

export interface Bus {
  id: string;
  ownerId: string;
  brand?: VehicleBrand;
  model?: VehicleModel;
  vehicleKey?: VehicleCategoryKey;
  ownerName: string;
  phone: string;
  plateNumber: string;
  modelName: string;
  modelYear: number;
  engine: EngineType;
  fuelType: FuelType;
  hasDpf: boolean;
  currentMileage: number;
  vin?: string;
  recordedAt: string;
}

export interface DtcEntry {
  code: string;
  brand: VehicleBrand;
  model: VehicleModel;
  system: 'محرك' | 'جير' | 'ABS' | 'إيرباق' | 'دبة الشكمان' | 'شبكة اتصال';
  modelYear: string; // e.g., '2005-2010', '2015-2020', 'الكل'
  yearStart: number;
  yearEnd: number;
  engine: EngineType | 'الكل';
  fuelType: FuelType | 'both';
  titleAr: string;
  descriptionAr: string;
  possibleCausesAr: [string, string, string];
  severity: SeverityLevel;
  recommendedActionAr: string;
  verificationStatus: VerificationStatus;
  partId?: string;
}

export interface LiveData {
  coolantTempC: number;      // PID 0105
  rpm: number;               // PID 010C
  speedKmh: number;          // PID 010D
  batteryVoltage: number;    // PID 0142
  fuelRateLph: number;       // Calculated / PID 015E (or MAF estimate)
  dpfTempC: number;          // PID 0178 / Toyota Mode 21 (needs verification on specific ECU)
  railPressureMpa: number;   // PID 0123 (Fuel Rail Pressure)
  dpfSootPercent: number;    // Toyota Mode 21 DPF soot load
  timestamp: number;
}

export interface OperationResult {
  ok: boolean;
  errorCode?: 'BATTERY_LOW' | 'CONNECTION_LOST' | 'UNSUPPORTED_ADAPTER' | 'CONDITIONS_NOT_MET' | 'TIMEOUT' | 'UNKNOWN';
  messageAr: string;
  steps?: string[];
}

export interface InspectionRecord {
  id: string;
  ownerId: string;
  busId: string;
  plateNumber: string;
  adapterType: AdapterType;
  dtcs: string[];
  notes?: string;
  aiUsed: boolean;
  manuallyVerified: boolean;
  liveSnapshot?: Partial<LiveData>;
  recordedAt: string;
}

export interface InjectorLog {
  id: string;
  ownerId: string;
  busId: string;
  plateNumber: string;
  cylinder: 1 | 2 | 3 | 4;
  oldCode?: string;
  newCode: string;
  status: 'OK' | 'FAIL';
  errorCode?: string;
  recordedAt: string;
}

export interface DpfLog {
  id: string;
  ownerId: string;
  busId: string;
  plateNumber: string;
  sootBefore: number;
  sootAfter: number;
  maxTemp: number;
  status: 'OK' | 'ABORTED' | 'FAIL';
  recordedAt: string;
}

export interface ManualCorrection {
  id: string;
  ownerId: string;
  brand?: VehicleBrand;
  model?: VehicleModel;
  code: string;
  modelYearRange: string;
  engine: EngineType | 'الكل';
  manualMeaningAr: string;
  engineerName: string;
  source: 'manual' | 'ai_feedback';
  aiWasCorrect?: boolean;
  recordedAt: string;
}

export type ReminderType = 'dpf' | 'injectors' | 'oil' | 'general' | 'custom';

export interface Reminder {
  id: string;
  ownerId: string;
  busId: string;
  plateNumber: string;
  customerName: string;
  customerPhone: string;
  type: ReminderType;
  titleAr: string;
  intervalKm: number;
  intervalDays: number;
  dueDate: string;
  lastResetAt: string;
  completedCount: number;
  recordedAt: string;
}

export interface RepairRecord {
  id: string;
  ownerId: string;
  busId: string;
  plateNumber: string;
  dtcCode: string;
  partNameAr: string;
  repairDescAr: string;
  costYemeni: number;
  agencyEstimateYemeni: number;
  savingsYemeni: number;
  returnedFault: boolean;
  verifiedManually: boolean;
  aiUsed: boolean;
  recordedAt: string;
}

export interface PairedDevice {
  id: string;
  ownerId: string;
  deviceName: string;
  transport: 'bluetooth' | 'usb';
  adapterKind: 'elm327' | 'j2534';
  chipHint?: string;
  recordedAt: string;
}

export interface WorkshopProfile {
  ownerId: string;
  workshopName: string;
  engineerName: string;
  autoConnectEnabled: boolean;
  recordedAt: string;
}

export interface ConnectionStatusInfo {
  mode: AdapterType;
  connected: boolean;
  deviceName: string;
  capabilityLabelAr: string;
  canProgram: boolean;
  bannerMessageAr?: string;
  bannerTone?: 'success' | 'warning';
}

export interface AiProbability {
  probabilityPercent: number;
  titleAr: string;
  firstCheckAr: string;
}

export interface AiDiagnosisResponse {
  possibilities: AiProbability[];
  warningAr: string;
}
