import { signInWithPopup, signOut } from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider } from './firebaseClient';
import { getDeviceFingerprint } from './deviceFingerprint';

export type LicenseStatusKind = 'unregistered' | 'trial' | 'active' | 'expired';
export type AdminBackendMode = 'server' | 'firebase-free';

export const DEVELOPER_ADMIN_EMAIL = 'nabilalzuraigy@gmail.com';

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
const ANNUAL_DURATION_DAYS = 365;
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

function tsToMs(val: unknown): number | undefined {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'object' && val !== null && 'toMillis' in val && typeof (val as { toMillis: unknown }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return undefined;
}

function generateCryptoActivationCode(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `DH-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

export function isCurrentUserDeveloperAdmin(): boolean {
  const user = auth.currentUser;
  return Boolean(
    user &&
      user.emailVerified &&
      user.email &&
      user.email.toLowerCase() === DEVELOPER_ADMIN_EMAIL.toLowerCase()
  );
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
      const idb = req.result;
      if (!idb.objectStoreNames.contains(IDB_LIC_STORE)) {
        idb.createObjectStore(IDB_LIC_STORE, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGetLic(key: string): Promise<LocalTrialBackupRecord | null> {
  try {
    const idb = await openLicIdb();
    return await new Promise((resolve) => {
      const tx = idb.transaction(IDB_LIC_STORE, 'readonly');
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
    const idb = await openLicIdb();
    await new Promise<void>((resolve) => {
      const tx = idb.transaction(IDB_LIC_STORE, 'readwrite');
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

async function syncTrialRecordToFirestoreBestEffort(
  ownerName: string,
  phone: string,
  normalizedPhone: string,
  deviceFingerprint: string,
  trialStartedAt: number,
  trialEndsAt: number
): Promise<void> {
  try {
    const recordId = `lic_${deviceFingerprint.slice(0, 24)}`;
    await setDoc(doc(db, 'licenseRecords', recordId), {
      ownerName: ownerName.slice(0, 100),
      phone: phone.slice(0, 30),
      normalizedPhone,
      fingerprint: deviceFingerprint,
      trialStartedAt,
      trialEndsAt,
      status: 'trial',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking (e.g., already recorded earlier or offline)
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

  // Free Firebase Spark plan path: IndexedDB + localStorage anti-reset + write-only Firestore log for admin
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

  if (!existing) {
    void syncTrialRecordToFirestoreBestEffort(
      cleanName,
      cleanPhone,
      normPhone,
      deviceFingerprint,
      trialStartedAt,
      trialEndsAt
    );
  }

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

async function activateCodeViaFirestore(
  ownerName: string,
  phone: string,
  deviceFingerprint: string,
  rawCode: string
): Promise<PublicLicenseStatus> {
  const cleanName = ownerName.trim();
  const cleanPhone = phone.trim();
  const normPhone = normalizePhoneClient(cleanPhone);
  const code = String(rawCode || '').trim().toUpperCase();

  if (cleanName.length < 2) throw new Error('اكتب اسم صاحب الورشة أولاً');
  if (normPhone.length < 7 || normPhone.length > 15) throw new Error('اكتب رقم التلفون المسجل به الكود');
  if (!/^DH-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/.test(code)) {
    throw new Error('صيغة كود التفعيل غير صحيحة، تأكد من الكود أو تواصل بالواتس 773143897');
  }

  const codeRef = doc(db, 'activationCodes', code);
  let snap;
  try {
    snap = await getDoc(codeRef);
  } catch {
    throw new Error('تعذر التحقق من الكود الآن، تأكد من الاتصال بالإنترنت وحاول مرة أخرى');
  }

  if (!snap.exists()) {
    throw new Error('كود التفعيل غير موجود، تأكد من الكود أو تواصل بالواتس 773143897');
  }

  const data = snap.data() as {
    code?: string;
    normalizedPhone?: string;
    durationDays?: number;
    status?: string;
  };

  if (data.status !== 'unused') {
    throw new Error('هذا الكود تم استخدامه مسبقاً، تواصل بالواتس 773143897');
  }

  if (data.normalizedPhone !== normPhone) {
    throw new Error('هذا الكود خاص برقم تلفون آخر');
  }

  const durationDays =
    typeof data.durationDays === 'number' && data.durationDays > 0
      ? Math.min(1825, data.durationDays)
      : ANNUAL_DURATION_DAYS;

  try {
    await updateDoc(codeRef, {
      status: 'used',
      usedAt: serverTimestamp(),
      usedByFingerprint: deviceFingerprint,
    });
  } catch {
    throw new Error('تعذر إتمام تفعيل الكود، قد يكون مستخدماً بالفعل');
  }

  const now = Date.now();
  const cached = getCachedLicense();
  const status: PublicLicenseStatus = {
    status: 'active',
    ownerName: cleanName,
    phone: cleanPhone,
    trialStartedAt: cached?.trialStartedAt || now,
    trialEndsAt: cached?.trialEndsAt || now,
    activatedAt: now,
    subscriptionEndsAt: now + durationDays * 86400000,
    daysRemaining: durationDays,
    adminWhatsapp: ADMIN_WA,
    trialPreviouslyUsed: true,
  };
  saveCachedLicense(status);
  return status;
}

export async function activateLicenseCode(
  ownerName: string,
  phone: string,
  activationCode: string
): Promise<PublicLicenseStatus> {
  const deviceFingerprint = await getDeviceFingerprint();
  try {
    const res = await fetch(apiUrl('/api/license/activate'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerName, phone, deviceFingerprint, activationCode }),
    });
    if (isJsonResponse(res)) {
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.messageAr || 'كود التفعيل غير صحيح');
      }
      const status = data as PublicLicenseStatus;
      saveCachedLicense(status);
      return status;
    }
  } catch (err) {
    if (err instanceof Error && !err.message.includes('fetch') && !err.message.includes('JSON')) {
      throw err;
    }
  }

  // Free Firebase Spark plan path: direct Firestore code verification & one-time redemption
  return activateCodeViaFirestore(ownerName, phone, deviceFingerprint, activationCode);
}

// === Admin Developer API Client ===
export interface AdminStatusResponse {
  mode: AdminBackendMode;
  configured: boolean;
  authenticated: boolean;
  adminWhatsapp: string;
  adminEmail?: string;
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
  try {
    const res = await fetch(apiUrl('/api/admin/status'), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (res.ok && isJsonResponse(res)) {
      const data = (await res.json()) as {
        configured: boolean;
        authenticated: boolean;
        adminWhatsapp: string;
      };
      return {
        mode: 'server',
        ...data,
      };
    }
  } catch {
    // Fall through to free Firebase Spark plan mode
  }

  return {
    mode: 'firebase-free',
    configured: true,
    authenticated: isCurrentUserDeveloperAdmin(),
    adminWhatsapp: ADMIN_WA,
    adminEmail: auth.currentUser?.email || undefined,
  };
}

export async function signInDeveloperAdminWithGoogle(): Promise<string> {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  if (
    !user.emailVerified ||
    !user.email ||
    user.email.toLowerCase() !== DEVELOPER_ADMIN_EMAIL.toLowerCase()
  ) {
    await signOut(auth);
    throw new Error('هذا الحساب غير مصرح له بلوحة الأدمن. سجّل الدخول بحساب المطور فقط.');
  }
  return 'firebase-admin-session';
}

export async function signOutDeveloperAdmin(): Promise<void> {
  await signOut(auth);
}

export async function claimAdminPasscode(passcode: string): Promise<string> {
  const res = await fetch(apiUrl('/api/admin/claim'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  if (!isJsonResponse(res)) {
    throw new Error('الخادم الخلفي غير مفعل في الخطة المجانية، استخدم دخول Google المطور');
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
    throw new Error('الخادم الخلفي غير مفعل في الخطة المجانية، استخدم دخول Google المطور');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.messageAr || 'كلمة مرور الأدمن غير صحيحة');
  return data.token as string;
}

export async function listAdminLicenses(
  token: string,
  mode: AdminBackendMode = 'server'
): Promise<{
  records: AdminLicenseRecord[];
  issuedCodes: AdminIssuedCode[];
}> {
  if (mode === 'firebase-free') {
    if (!isCurrentUserDeveloperAdmin()) {
      throw new Error('يلزم تسجيل دخول حساب المطور عبر Google');
    }
    const [recordsSnap, codesSnap] = await Promise.all([
      getDocs(query(collection(db, 'licenseRecords'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'activationCodes'), orderBy('createdAt', 'desc'), limit(100))),
    ]);

    const now = Date.now();
    const records: AdminLicenseRecord[] = recordsSnap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const trialStartedAt = typeof data.trialStartedAt === 'number' ? data.trialStartedAt : now;
      const trialEndsAt = typeof data.trialEndsAt === 'number' ? data.trialEndsAt : now;
      const activatedAt = typeof data.activatedAt === 'number' ? data.activatedAt : undefined;
      const subscriptionEndsAt =
        typeof data.subscriptionEndsAt === 'number' ? data.subscriptionEndsAt : undefined;
      const computed = recomputeLicense({
        status: 'trial',
        trialStartedAt,
        trialEndsAt,
        activatedAt,
        subscriptionEndsAt,
        daysRemaining: 0,
        adminWhatsapp: ADMIN_WA,
      });
      return {
        id: d.id,
        ownerName: String(data.ownerName || ''),
        phone: String(data.phone || ''),
        normalizedPhone: String(data.normalizedPhone || ''),
        fingerprints: data.fingerprint ? [String(data.fingerprint)] : [],
        trialStartedAt,
        trialEndsAt,
        activatedAt,
        subscriptionEndsAt,
        activationCode: typeof data.activationCode === 'string' ? data.activationCode : undefined,
        computedStatus: computed.status,
        daysRemaining: computed.daysRemaining,
      };
    });

    const issuedCodes: AdminIssuedCode[] = codesSnap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        code: String(data.code || d.id),
        normalizedPhone: String(data.normalizedPhone || ''),
        durationDays: typeof data.durationDays === 'number' ? data.durationDays : ANNUAL_DURATION_DAYS,
        note: typeof data.note === 'string' ? data.note : undefined,
        createdAt: tsToMs(data.createdAt) || now,
        usedAt: data.status === 'used' ? tsToMs(data.usedAt) || now : undefined,
      };
    });

    return { records, issuedCodes };
  }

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
  durationDays = ANNUAL_DURATION_DAYS,
  note?: string,
  mode: AdminBackendMode = 'server'
): Promise<{ code: string; normalizedPhone: string }> {
  if (mode === 'firebase-free') {
    if (!isCurrentUserDeveloperAdmin() || !auth.currentUser) {
      throw new Error('يلزم تسجيل دخول حساب المطور عبر Google');
    }
    const normalizedPhone = normalizePhoneClient(phone);
    if (normalizedPhone.length < 7 || normalizedPhone.length > 15) {
      throw new Error('رقم التلفون غير صحيح');
    }
    const safeDays = Math.min(1825, Math.max(1, Math.round(Number(durationDays) || ANNUAL_DURATION_DAYS)));
    const code = generateCryptoActivationCode();
    const cleanNote = typeof note === 'string' ? note.trim().slice(0, 100) : '';
    const payload: Record<string, unknown> = {
      code,
      normalizedPhone,
      durationDays: safeDays,
      status: 'unused',
      createdBy: auth.currentUser.uid,
      createdAt: serverTimestamp(),
    };
    if (cleanNote) payload.note = cleanNote;

    await setDoc(doc(db, 'activationCodes', code), payload);
    return { code, normalizedPhone };
  }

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
  action: 'expire_now' | 'grant_year',
  mode: AdminBackendMode = 'server'
): Promise<void> {
  if (mode === 'firebase-free') {
    if (!isCurrentUserDeveloperAdmin()) {
      throw new Error('يلزم تسجيل دخول حساب المطور عبر Google');
    }
    const now = Date.now();
    const docRef = doc(db, 'licenseRecords', recordId);
    if (action === 'expire_now') {
      await updateDoc(docRef, {
        trialEndsAt: now - 60000,
        status: 'expired',
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        activatedAt: now,
        subscriptionEndsAt: now + ANNUAL_DURATION_DAYS * 86400000,
        status: 'active',
        updatedAt: serverTimestamp(),
      });
    }
    return;
  }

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
