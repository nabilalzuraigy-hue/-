export interface ObdPidDefinition {
  pid: string;
  nameAr: string;
  unit: string;
  verified: boolean;
  note: string;
}

/**
 * SAE J1979 Standard PIDs & Toyota Hiace specific command definitions.
 */
export const TOYOTA_PIDS: Record<string, ObdPidDefinition> = {
  COOLANT_TEMP: {
    pid: '0105',
    nameAr: 'حرارة المحرك',
    unit: '°C',
    verified: true,
    note: 'SAE J1979 مؤكد: (A - 40)'
  },
  ENGINE_RPM: {
    pid: '010C',
    nameAr: 'دورات المحرك RPM',
    unit: 'RPM',
    verified: true,
    note: 'SAE J1979 مؤكد: ((256 * A) + B) / 4'
  },
  VEHICLE_SPEED: {
    pid: '010D',
    nameAr: 'السرعة',
    unit: 'كم/س',
    verified: true,
    note: 'SAE J1979 مؤكد: A'
  },
  CONTROL_MODULE_VOLTAGE: {
    pid: '0142',
    nameAr: 'ضغط البطارية',
    unit: 'V',
    verified: true,
    note: 'SAE J1979 مؤكد: ((256 * A) + B) / 1000'
  },
  FUEL_RAIL_PRESSURE: {
    pid: '0123',
    nameAr: 'ضغط مسطرة الديزل',
    unit: 'MPa',
    verified: true,
    note: 'SAE J1979 مؤكد: ((256 * A) + B) * 10 kPa'
  },
  FUEL_RATE: {
    pid: '015E',
    nameAr: 'استهلاك الوقود',
    unit: 'لتر/س',
    verified: false,
    // يحتاج تأكيد - لم يتم التحقق على جميع موديلات هايس القديمة 2KD (تستخدم حساب MAF أحياناً)
    note: 'يحتاج تأكيد - لم يتم التحقق من دعمه في كافة كمبيوترات هايس، استشر وثائق Toyota Techstream و SAE J1979'
  },
  DPF_TEMP: {
    pid: '0178',
    nameAr: 'حرارة دبة الشكمان',
    unit: '°C',
    verified: false,
    // يحتاج تأكيد - لم يتم التحقق، واستشر وثائق تويوتا الرسمية Toyota Techstream و SAE J1979
    note: 'يحتاج تأكيد - قد يختلف في تويوتا إلى Mode 21 حسب سنة الصنع، استشر وثائق Toyota Techstream'
  }
};

export const ELM_INIT_COMMANDS = [
  'ATZ',    // Reset & identify ELM327 chip regardless of Bluetooth name
  'ATE0',   // Echo off
  'ATL0',   // Linefeeds off
  'ATS0',   // Spaces off
  'ATH0',   // Headers off
  'ATSP0',  // Auto protocol (ISO 15765 CAN / ISO 14230 KWP2000)
] as const;

export const TOYOTA_DTC_COMMANDS = {
  READ_STORED_DTCS: '03',
  READ_PENDING_DTCS: '07',
  READ_PERMANENT_DTCS: '0A',
  CLEAR_DTCS: '04',
  READ_VIN: '0902',
  TESTER_PRESENT: '3E00',
} as const;

/**
 * Safety gate for real J2534 / ThinkDiag ECU programming commands.
 */
// أمر البرمجة الحقيقي يجب جلبه من برنامج Techstream الأصلي واختباره على باص تجريبي قبل الاستخدام مع زبون
export const TECHSTREAM_COMMANDS_VERIFIED = false;

export const TOYOTA_PROGRAMMING_SPEC = {
  // أمر البرمجة الحقيقي يجب جلبه من برنامج Techstream الأصلي واختباره على باص تجريبي قبل الاستخدام مع زبون
  SECURITY_ACCESS_NOTE: 'أمر Security Access الخاص بتويوتا هايس يتطلب مصادقة Seed/Key من Techstream الأصلي',
  INJECTOR_WRITE_NOTE: 'أمر كتابة كود تعويض البخاخ (30 حرف) يختلف بين كمبيوتر 1KD/2KD (KWP2000) و 1GD (UDS)',
  PILOT_LEARNING_NOTE: 'أمر تعليم البخاخات Pilot Quantity Learning يجب جلبه من Techstream واختباره على باص تجريبي',
  DPF_REGEN_NOTE: 'أمر تنظيف دبة الشكمان DPF Active Test يجب جلبه من Techstream الأصلي لـ 1GD-FTV'
};

export const SUPPORTED_USB_CHIP_VENDORS = [
  { vendorId: 0x0403, name: 'FTDI FT232RL (USB Adapter)' },
  { vendorId: 0x1A86, name: 'WCH CH340 Serial' },
  { vendorId: 0x10C4, name: 'Silicon Labs CP2102' },
] as const;

export const BLE_SERIAL_SERVICE_UUIDS = [
  '0000ffe0-0000-1000-8000-00805f9b34fb',
  '0000fff0-0000-1000-8000-00805f9b34fb',
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
  '49535343-fe7d-4ae5-8fa9-9fafd205e455',
  '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
] as const;

export function getPidAuditStats() {
  const all = Object.values(TOYOTA_PIDS);
  const confirmed = all.filter((p) => p.verified).length;
  const unconfirmed = all.filter((p) => !p.verified).length;
  return { total: all.length, confirmed, unconfirmed };
}
