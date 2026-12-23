import { getDeviceFingerprint } from './deviceFingerprint';

export type LicenseStatusKind = 'unregistered' | 'trial' | 'active' | 'expired';

export interface PublicLicenseStatus {
  status: LicenseStatusKind;
  ownerName?: string;
  phone?: string;
  trialStartedAt?: number;
  trialEndsAt?: number;
  activatedAt?: number;
  subscriptionEndsAt?: number;
  daysRemaining: number;
  adminWhatsapp: string;
  trialPreviouslyUsed?: boolean;
}

const LOCAL_LICENSE_KEY = 'dh_workshop_license_v1';
const IDB_LIC_NAME = 'hiace_doctor_lic_db';
const IDB_LIC_STORE = 'records';
const TRIAL_DURATION_MS = 15 * 24 * 60 * 60 * 1000;
const ADMIN_WA = '773143897';

function apiUrl(path: string): string {
  const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
  return `${base}${path}`;
}

function isJsonResponse(res: Response): boolean {
  return Boolean(res.headers.get('content-type')?.toLowerCase().includes('application/json'));
}

function normalizePhoneClient(raw: string): string {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (digits.startsWith('00967')) return digits.slice(5);
  if (digits.startsWith('967') && digits.length >= 10) return digits.slice(3);
  if (digits.startsWith('0') && digits.length >= 10) return digits.slice(1);
  return digits;
}

interface LocalTrialBackupRecord {
  key: string; // fp:<hash> or phone:<norm>
  ownerName: string;
  phone: string;
  trialStartedAt: number;
  trialEndsAt: number;
}

function openLicIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_LIC_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_LIC_STORE)) {
        db.createObjectStore(IDB_LIC_STORE, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGetLic(key: string): Promise<LocalTrialBackupRecord | null> {
  try {
    const db = await openLicIdb();
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_LIC_STORE, 'readonly');
      const req = tx.objectStore(IDB_LIC_STORE).get(key);
      req.onsuccess = () => resolve((req.result as LocalTrialBackupRecord) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function idbPutLic(rec: LocalTrialBackupRecord): Promise<void> {
  try {
    const db = await openLicIdb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_LIC_STORE, 'readwrite');
      tx.objectStore(IDB_LIC_STORE).put(rec);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore storage restriction
  }
}

function recomputeLicense(parsed: PublicLicenseStatus): PublicLicenseStatus {
  const now = Date.now();
  if (parsed.subscriptionEndsAt) {
    if (now < parsed.subscriptionEndsAt) {
      return {
        ...parsed,
        status: 'active',
        daysRemaining: Math.max(1, Math.ceil((parsed.subscriptionEndsAt - now) / 86400000)),
      };
    }
    return { ...parsed, status: 'expired', daysRemaining: 0 };
  }
  if (parsed.trialEndsAt) {
    if (now < parsed.trialEndsAt) {
      return {
        ...parsed,
        status: 'trial',
        daysRemaining: Math.max(1, Math.ceil((parsed.trialEndsAt - now) / 86400000)),
      };
    }
    return { ...parsed, status: 'expired', daysRemaining: 0 };
  }
  return parsed;
}

export function getCachedLicense(): PublicLicenseStatus | null {
  try {
    const raw = localStorage.getItem(LOCAL_LICENSE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PublicLicenseStatus;
    return recomputeLicense(parsed);
  } catch {
    return null;
  }
}

function saveCachedLicense(status: PublicLicenseStatus): void {
  try {
    if (status.status !== 'unregistered') {
      localStorage.setItem(LOCAL_LICENSE_KEY, JSON.stringify(status));
    }
  } catch {
    // ignore storage quota
  }
}

export async function fetchLicenseStatus(phone?: string): Promise<PublicLicenseStatus> {
  const deviceFingerprint = await getDeviceFingerprint();
  const cached = getCachedLicense();
  const normPhone = normalizePhoneClient(phone || cached?.phone || '');
  try {
    const res = await fetch(apiUrl('/api/license/status'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceFingerprint,
        phone: phone || cached?.phone,
      }),
    });
    if (!res.ok || !isJsonResponse(res)) {
      if (cached) return cached;
      const byFp = await idbGetLic(`fp:${deviceFingerprint}`);
      const byPhone = normPhone ? await idbGetLic(`phone:${normPhone}`) : null;
      const rec = byFp || byPhone;
      if (rec) {
        const status = recomputeLicense({
          status: 'trial',
          ownerName: rec.ownerName,
          phone: rec.phone,
          trialStartedAt: rec.trialStartedAt,
          trialEndsAt: rec.trialEndsAt,
          daysRemaining: 0,
          adminWhatsapp: ADMIN_WA,
          trialPreviouslyUsed: true,
        });
        saveCachedLicense(status);
        return status;
      }
      return { status: 'unregistered', daysRemaining: 0, adminWhatsapp: ADMIN_WA };
    }
    const data = (await res.json()) as PublicLicenseStatus;
    if (data.status !== 'unregistered') {
      saveCachedLicense(data);
    } else if (cached && cached.status !== 'unregistered') {
      return cached;
    }
    return data;
  } catch {
    if (cached) return cached;
    return {
      status: 'unregistered',
      daysRemaining: 0,
      adminWhatsapp: ADMIN_WA,
    };
  }
}

export async function startFreeTrial(ownerName: string, phone: string): Promise<PublicLicenseStatus> {
  const cleanName = ownerName.trim();
  const cleanPhone = phone.trim();
  const normPhone = normalizePhoneClient(cleanPhone);
  if (cleanName.length < 2) throw new Error('اكتب اسم صاحب الورشة بشكل صحيح');
  if (normPhone.length < 7 || normPhone.length > 15) throw new Error('اكتب رقم تلفون صحيح');

  const deviceFingerprint = await getDeviceFingerprint();
  try {
    const res = await fetch(apiUrl('/api/license/start-trial'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerName: cleanName, phone: cleanPhone, deviceFingerprint }),
    });
    if (isJsonResponse(res)) {
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.messageAr || 'تعذر بدء الفترة المجانية');
      }
      const status = data as PublicLicenseStatus;
      saveCachedLicense(status);
      if (status.trialStartedAt && status.trialEndsAt) {
        await idbPutLic({
          key: `fp:${deviceFingerprint}`,
          ownerName: cleanName,
          phone: cleanPhone,
          trialStartedAt: status.trialStartedAt,
          trialEndsAt: status.trialEndsAt,
        });
        await idbPutLic({
          key: `phone:${normPhone}`,
          ownerName: cleanName,
          phone: cleanPhone,
          trialStartedAt: status.trialStartedAt,
          trialEndsAt: status.trialEndsAt,
        });
      }
      return status;
    }
  } catch (err) {
    if (err instanceof Error && !err.message.includes('fetch') && !err.message.includes('JSON')) {
      throw err;
    }
  }

  // Static Firebase Hosting fallback with IndexedDB + localStorage anti-reset binding
  const byFp = await idbGetLic(`fp:${deviceFingerprint}`);
  const byPhone = await idbGetLic(`phone:${normPhone}`);
  const existing = byFp || byPhone;
  const now = Date.now();
  const trialStartedAt = existing ? existing.trialStartedAt : now;
  const trialEndsAt = existing ? existing.trialEndsAt : now + TRIAL_DURATION_MS;

  await idbPutLic({
    key: `fp:${deviceFingerprint}`,
    ownerName: cleanName,
    phone: cleanPhone,
    trialStartedAt,
    trialEndsAt,
  });
  await idbPutLic({
    key: `phone:${normPhone}`,
    ownerName: cleanName,
    phone: cleanPhone,
    trialStartedAt,
    trialEndsAt,
  });

  const status = recomputeLicense({
    status: 'trial',
    ownerName: cleanName,
    phone: cleanPhone,
    trialStartedAt,
    trialEndsAt,
    daysRemaining: 0,
    adminWhatsapp: ADMIN_WA,
    trialPreviouslyUsed: true,
  });
  saveCachedLicense(status);
  return status;
}

export async function activateLicenseCode(
  ownerName: string,
  phone: string,
  activationCode: string
): Promise<PublicLicenseStatus> {
  const deviceFingerprint = await getDeviceFingerprint();
  const res = await fetch(apiUrl('/api/license/activate'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerName, phone, deviceFingerprint, activationCode }),
  });
  if (!isJsonResponse(res)) {
    throw new Error('تفعيل الكود السنوي يحتاج ربط خادم التفعيل بالاستضافة، تواصل بالواتس 773143897');
  }
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.messageAr || 'كود التفعيل غير صحيح');
  }
  const status = data as PublicLicenseStatus;
  saveCachedLicense(status);
  return status;
}

// === Admin Developer API Client (token stays in memory only) ===
export interface AdminStatusResponse {
  configured: boolean;
  authenticated: boolean;
  adminWhatsapp: string;
}

export interface AdminLicenseRecord {
  id: string;
  ownerName: string;
  phone: string;
  normalizedPhone: string;
  fingerprints: string[];
  trialStartedAt: number;
  trialEndsAt: number;
  activatedAt?: number;
  subscriptionEndsAt?: number;
  activationCode?: string;
  computedStatus: LicenseStatusKind;
  daysRemaining: number;
}

export interface AdminIssuedCode {
  code: string;
  normalizedPhone: string;
  durationDays: number;
  note?: string;
  createdAt: number;
  usedAt?: number;
}

export async function getAdminStatus(token?: string): Promise<AdminStatusResponse> {
  let res: Response;
  try {
    res = await fetch(apiUrl('/api/admin/status'), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch {
    throw new Error('تعذر الوصول إلى خادم الأدمن المطور (Cloud Run / Node)');
  }
  if (!res.ok || !isJsonResponse(res)) {
    throw new Error('لوحة الأدمن المطور تتطلب ربط خادم API (Cloud Run) بواجهة الموقع');
  }
  return (await res.json()) as AdminStatusResponse;
}

export async function claimAdminPasscode(passcode: string): Promise<string> {
  const res = await fetch(apiUrl('/api/admin/claim'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  if (!isJsonResponse(res)) {
    throw new Error('لوحة الأدمن المطور تتطلب تشغيل الخادم (Cloud Run / Node)');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.messageAr || 'تعذر تعيين كلمة المرور');
  return data.token as string;
}

export async function loginAdmin(passcode: string): Promise<string> {
  const res = await fetch(apiUrl('/api/admin/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  if (!isJsonResponse(res)) {
    throw new Error('لوحة الأدمن المطور تتطلب تشغيل الخادم (Cloud Run / Node)');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.messageAr || 'كلمة مرور الأدمن غير صحيحة');
  return data.token as string;
}

export async function listAdminLicenses(token: string): Promise<{
  records: AdminLicenseRecord[];
  issuedCodes: AdminIssuedCode[];
}> {
  const res = await fetch(apiUrl('/api/admin/licenses'), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!isJsonResponse(res)) throw new Error('تعذر جلب السجلات من الخادم');
  const data = await res.json();
  if (!res.ok) throw new Error(data.messageAr || 'تعذر جلب السجلات');
  return data;
}

export async function generateAnnualCode(
  token: string,
  phone: string,
  durationDays = 365,
  note?: string
): Promise<{ code: string; normalizedPhone: string }> {
  const res = await fetch(apiUrl('/api/admin/generate-code'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ phone, durationDays, note }),
  });
  if (!isJsonResponse(res)) throw new Error('تعذر توليد الكود على الخادم');
  const data = await res.json();
  if (!res.ok) throw new Error(data.messageAr || 'تعذر توليد الكود');
  return data;
}

export async function adminUpdateLicense(
  token: string,
  recordId: string,
  action: 'expire_now' | 'grant_year'
): Promise<void> {
  const res = await fetch(apiUrl('/api/admin/update-license'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ recordId, action }),
  });
  if (!isJsonResponse(res)) throw new Error('تعذر التحديث على الخادم');
  const data = await res.json();
  if (!res.ok) throw new Error(data.messageAr || 'تعذر التحديث');
}
