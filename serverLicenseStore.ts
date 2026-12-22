import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export const ADMIN_WHATSAPP_NUMBER = '773143897';
const TRIAL_DURATION_MS = 15 * 24 * 60 * 60 * 1000;
const ANNUAL_DURATION_DAYS = 365;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

const DATA_DIR = path.resolve(process.cwd(), '.data');
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');
const LICENSES_FILE = path.join(DATA_DIR, 'workshop-licenses.json');

interface AdminAuthStore {
  passwordSalt: string;
  passwordHash: string;
  licenseSaltSecret: string;
  sessionSecret: string;
  claimedAt: string;
}

export interface LicenseRecord {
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
  updatedAt: number;
}

interface IssuedCodeRecord {
  code: string;
  normalizedPhone: string;
  durationDays: number;
  note?: string;
  createdAt: number;
  usedAt?: number;
  usedByFingerprint?: string;
}

interface LicenseDatabase {
  records: LicenseRecord[];
  issuedCodes: IssuedCodeRecord[];
}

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

const fallbackEphemeralSessionSecret = crypto.randomBytes(32).toString('hex');
const fallbackEphemeralLicenseSalt = crypto.randomBytes(32).toString('hex');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFileAtomic(filePath: string, data: unknown): void {
  ensureDataDir();
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function readAdminAuth(): AdminAuthStore | null {
  return readJsonFile<AdminAuthStore | null>(AUTH_FILE, null);
}

function readLicenseDb(): LicenseDatabase {
  const db = readJsonFile<LicenseDatabase>(LICENSES_FILE, { records: [], issuedCodes: [] });
  return {
    records: Array.isArray(db.records) ? db.records : [],
    issuedCodes: Array.isArray(db.issuedCodes) ? db.issuedCodes : [],
  };
}

function writeLicenseDb(db: LicenseDatabase): void {
  writeJsonFileAtomic(LICENSES_FILE, db);
}

export function normalizePhone(raw: string): string {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (digits.startsWith('00967')) return digits.slice(5);
  if (digits.startsWith('967') && digits.length >= 10) return digits.slice(3);
  if (digits.startsWith('0') && digits.length >= 10) return digits.slice(1);
  return digits;
}

export function isValidFingerprint(fp: unknown): fp is string {
  return typeof fp === 'string' && /^[a-fA-F0-9]{32,128}$/.test(fp.trim());
}

export function isAdminConfigured(): boolean {
  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPass.length > 0) return true;
  const store = readAdminAuth();
  return Boolean(store && store.passwordHash && store.passwordSalt);
}

export function claimInitialAdminPasscode(passcode: string): { ok: boolean; error?: string } {
  if (isAdminConfigured()) {
    return { ok: false, error: 'كلمة مرور الأدمن مفعلة مسبقاً.' };
  }
  if (typeof passcode !== 'string' || passcode.trim().length < 6 || passcode.trim().length > 100) {
    return { ok: false, error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.' };
  }
  const passwordSalt = crypto.randomBytes(16).toString('hex');
  const passwordHash = crypto.scryptSync(passcode.trim(), passwordSalt, 64).toString('hex');
  const authStore: AdminAuthStore = {
    passwordSalt,
    passwordHash,
    licenseSaltSecret: crypto.randomBytes(32).toString('hex'),
    sessionSecret: crypto.randomBytes(32).toString('hex'),
    claimedAt: new Date().toISOString(),
  };
  writeJsonFileAtomic(AUTH_FILE, authStore);
  return { ok: true };
}

export function verifyAdminPasscode(passcode: string): boolean {
  if (typeof passcode !== 'string' || passcode.length === 0 || passcode.length > 128) return false;
  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPass.length > 0) {
    const a = crypto.createHash('sha256').update(passcode.trim()).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  const store = readAdminAuth();
  if (!store) return false;
  const derived = crypto.scryptSync(passcode.trim(), store.passwordSalt, 64);
  const storedBuf = Buffer.from(store.passwordHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function getSessionSigningSecret(): string {
  const envSecret = (process.env.SESSION_SIGNING_SECRET || '').trim();
  if (envSecret) return envSecret;
  const store = readAdminAuth();
  return store?.sessionSecret || fallbackEphemeralSessionSecret;
}

function getEffectiveSecretSalt(): Buffer {
  const envSalt = (process.env.LICENSE_SECRET_SALT || '').trim();
  const store = readAdminAuth();
  const baseSecret = envSalt || store?.licenseSaltSecret || fallbackEphemeralLicenseSalt;
  return crypto
    .createHmac('sha256', baseSecret)
    .update(`${ADMIN_WHATSAPP_NUMBER}:hiace-doctor-annual-salt`)
    .digest();
}

export function issueAdminBearerToken(): string {
  const exp = Date.now() + TOKEN_TTL_MS;
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `${exp}.${nonce}`;
  const sig = crypto
    .createHmac('sha256', getSessionSigningSecret())
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

export function verifyAdminBearerToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  if (!/^[a-f0-9]{16}$/.test(nonce) || !/^[a-f0-9]{64}$/.test(sig)) return false;
  const expected = crypto
    .createHmac('sha256', getSessionSigningSecret())
    .update(`${expStr}.${nonce}`)
    .digest('hex');
  return crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'));
}

function signActivationCode(normalizedPhone: string, nonce: string, durationDays: number): string {
  const payload = `${normalizedPhone}:${nonce}:${durationDays}`;
  const mac = crypto
    .createHmac('sha256', getEffectiveSecretSalt())
    .update(payload)
    .digest('hex')
    .slice(0, 8)
    .toUpperCase();
  return `DH-${nonce}-${mac}`;
}

export function generateActivationCodeForCustomer(
  phone: string,
  durationDays = ANNUAL_DURATION_DAYS,
  note?: string
): { ok: boolean; code?: string; normalizedPhone?: string; error?: string } {
  const normalizedPhone = normalizePhone(phone);
  if (normalizedPhone.length < 7 || normalizedPhone.length > 15) {
    return { ok: false, error: 'رقم التلفون غير صحيح' };
  }
  const safeDays = Math.min(1825, Math.max(1, Math.round(Number(durationDays) || ANNUAL_DURATION_DAYS)));
  const nonce = crypto.randomBytes(2).toString('hex').toUpperCase();
  const code = signActivationCode(normalizedPhone, nonce, safeDays);

  const db = readLicenseDb();
  db.issuedCodes.unshift({
    code,
    normalizedPhone,
    durationDays: safeDays,
    note: typeof note === 'string' ? note.trim().slice(0, 100) : undefined,
    createdAt: Date.now(),
  });
  writeLicenseDb(db);

  return { ok: true, code, normalizedPhone };
}

function toPublicStatus(rec: LicenseRecord | undefined, now = Date.now()): PublicLicenseStatus {
  if (!rec) {
    return {
      status: 'unregistered',
      daysRemaining: 0,
      adminWhatsapp: ADMIN_WHATSAPP_NUMBER,
    };
  }

  if (rec.subscriptionEndsAt && now < rec.subscriptionEndsAt) {
    const daysRemaining = Math.max(1, Math.ceil((rec.subscriptionEndsAt - now) / 86400000));
    return {
      status: 'active',
      ownerName: rec.ownerName,
      phone: rec.phone,
      trialStartedAt: rec.trialStartedAt,
      trialEndsAt: rec.trialEndsAt,
      activatedAt: rec.activatedAt,
      subscriptionEndsAt: rec.subscriptionEndsAt,
      daysRemaining,
      adminWhatsapp: ADMIN_WHATSAPP_NUMBER,
      trialPreviouslyUsed: true,
    };
  }

  if (now < rec.trialEndsAt) {
    const daysRemaining = Math.max(1, Math.ceil((rec.trialEndsAt - now) / 86400000));
    return {
      status: 'trial',
      ownerName: rec.ownerName,
      phone: rec.phone,
      trialStartedAt: rec.trialStartedAt,
      trialEndsAt: rec.trialEndsAt,
      daysRemaining,
      adminWhatsapp: ADMIN_WHATSAPP_NUMBER,
      trialPreviouslyUsed: true,
    };
  }

  return {
    status: 'expired',
    ownerName: rec.ownerName,
    phone: rec.phone,
    trialStartedAt: rec.trialStartedAt,
    trialEndsAt: rec.trialEndsAt,
    activatedAt: rec.activatedAt,
    subscriptionEndsAt: rec.subscriptionEndsAt,
    daysRemaining: 0,
    adminWhatsapp: ADMIN_WHATSAPP_NUMBER,
    trialPreviouslyUsed: true,
  };
}

function findRecordByDeviceOrPhone(
  db: LicenseDatabase,
  fingerprint: string,
  normalizedPhone?: string
): LicenseRecord | undefined {
  const fpMatches = db.records.filter((r) => r.fingerprints.includes(fingerprint));
  const phoneMatches = normalizedPhone
    ? db.records.filter((r) => r.normalizedPhone === normalizedPhone)
    : [];
  const allMatches = [...fpMatches, ...phoneMatches];
  if (allMatches.length === 0) return undefined;

  // Prefer active subscription if any, otherwise earliest trialStartedAt (anti-reset)
  const active = allMatches.find((r) => r.subscriptionEndsAt && r.subscriptionEndsAt > Date.now());
  if (active) return active;

  allMatches.sort((a, b) => a.trialStartedAt - b.trialStartedAt);
  return allMatches[0];
}

export function checkLicenseStatus(fingerprint: string, phone?: string): PublicLicenseStatus {
  const normPhone = phone ? normalizePhone(phone) : undefined;
  const db = readLicenseDb();
  const rec = findRecordByDeviceOrPhone(db, fingerprint, normPhone);
  return toPublicStatus(rec);
}

export function startOrResumeTrial(
  ownerName: string,
  phone: string,
  fingerprint: string
): { ok: boolean; license?: PublicLicenseStatus; error?: string } {
  const cleanName = ownerName.trim();
  const normPhone = normalizePhone(phone);
  if (cleanName.length < 2 || cleanName.length > 100) {
    return { ok: false, error: 'اكتب اسم صاحب الورشة بشكل صحيح' };
  }
  if (normPhone.length < 7 || normPhone.length > 15) {
    return { ok: false, error: 'اكتب رقم تلفون صحيح' };
  }
  if (!isValidFingerprint(fingerprint)) {
    return { ok: false, error: 'تعذر التحقق من بصمة الجهاز' };
  }

  const db = readLicenseDb();
  const now = Date.now();
  const existing = findRecordByDeviceOrPhone(db, fingerprint, normPhone);

  if (existing) {
    // Anti-reset: keep original trialStartedAt and trialEndsAt
    if (!existing.fingerprints.includes(fingerprint)) {
      existing.fingerprints.push(fingerprint);
    }
    existing.ownerName = cleanName;
    existing.updatedAt = now;
    writeLicenseDb(db);
    return { ok: true, license: toPublicStatus(existing, now) };
  }

  const created: LicenseRecord = {
    id: `lic_${crypto.randomBytes(6).toString('hex')}`,
    ownerName: cleanName,
    phone: phone.trim(),
    normalizedPhone: normPhone,
    fingerprints: [fingerprint],
    trialStartedAt: now,
    trialEndsAt: now + TRIAL_DURATION_MS,
    updatedAt: now,
  };
  db.records.unshift(created);
  writeLicenseDb(db);
  return { ok: true, license: toPublicStatus(created, now) };
}

export function activateAnnualCode(
  ownerName: string,
  phone: string,
  fingerprint: string,
  rawCode: string
): { ok: boolean; license?: PublicLicenseStatus; error?: string } {
  const cleanName = ownerName.trim();
  const normPhone = normalizePhone(phone);
  const code = String(rawCode || '').trim().toUpperCase();

  if (cleanName.length < 2 || cleanName.length > 100) {
    return { ok: false, error: 'اكتب اسم صاحب الورشة أولاً' };
  }
  if (normPhone.length < 7 || normPhone.length > 15) {
    return { ok: false, error: 'اكتب رقم التلفون المسجل به الكود' };
  }
  if (!isValidFingerprint(fingerprint)) {
    return { ok: false, error: 'تعذر التحقق من بصمة الجهاز' };
  }

  const match = /^DH-([A-F0-9]{4})-([A-F0-9]{8})$/.exec(code);
  if (!match) {
    return { ok: false, error: 'صيغة كود التفعيل غير صحيحة' };
  }
  const [, nonce, providedMac] = match;

  const db = readLicenseDb();
  const issued = db.issuedCodes.find((c) => c.code === code);
  const durationDays = issued?.durationDays || ANNUAL_DURATION_DAYS;

  if (issued && issued.normalizedPhone !== normPhone) {
    return { ok: false, error: 'هذا الكود خاص برقم تلفون آخر' };
  }

  const expectedCode = signActivationCode(normPhone, nonce, durationDays);
  const expectedMac = expectedCode.split('-')[2];
  const validSig = crypto.timingSafeEqual(
    Buffer.from(providedMac, 'utf8'),
    Buffer.from(expectedMac, 'utf8')
  );

  if (!validSig) {
    return { ok: false, error: 'كود التفعيل غير صحيح لهذا الرقم، تأكد من الكود أو تواصل بالواتس 773143897' };
  }

  const now = Date.now();
  const subMs = durationDays * 24 * 60 * 60 * 1000;

  let rec = findRecordByDeviceOrPhone(db, fingerprint, normPhone);
  if (!rec) {
    rec = {
      id: `lic_${crypto.randomBytes(6).toString('hex')}`,
      ownerName: cleanName,
      phone: phone.trim(),
      normalizedPhone: normPhone,
      fingerprints: [fingerprint],
      trialStartedAt: now,
      trialEndsAt: now,
      updatedAt: now,
    };
    db.records.unshift(rec);
  }

  if (!rec.fingerprints.includes(fingerprint)) {
    rec.fingerprints.push(fingerprint);
  }
  rec.ownerName = cleanName;
  rec.phone = phone.trim();
  rec.normalizedPhone = normPhone;
  rec.activatedAt = now;
  rec.subscriptionEndsAt = now + subMs;
  rec.activationCode = code;
  rec.updatedAt = now;

  if (issued && !issued.usedAt) {
    issued.usedAt = now;
    issued.usedByFingerprint = fingerprint;
  }

  writeLicenseDb(db);
  return { ok: true, license: toPublicStatus(rec, now) };
}

export function listAllLicensesForAdmin(): {
  records: (LicenseRecord & { computedStatus: LicenseStatusKind; daysRemaining: number })[];
  issuedCodes: IssuedCodeRecord[];
} {
  const db = readLicenseDb();
  const now = Date.now();
  const records = db.records.map((r) => {
    const pub = toPublicStatus(r, now);
    return {
      ...r,
      computedStatus: pub.status,
      daysRemaining: pub.daysRemaining,
    };
  });
  return { records, issuedCodes: db.issuedCodes };
}

export function adminUpdateLicenseAction(
  recordId: string,
  action: 'expire_now' | 'grant_year'
): { ok: boolean; error?: string } {
  const db = readLicenseDb();
  const rec = db.records.find((r) => r.id === recordId);
  if (!rec) return { ok: false, error: 'السجل غير موجود' };
  const now = Date.now();
  if (action === 'expire_now') {
    rec.trialEndsAt = now - 60000;
    rec.subscriptionEndsAt = undefined;
  } else if (action === 'grant_year') {
    rec.activatedAt = now;
    rec.subscriptionEndsAt = now + ANNUAL_DURATION_DAYS * 86400000;
  }
  rec.updatedAt = now;
  writeLicenseDb(db);
  return { ok: true };
}
