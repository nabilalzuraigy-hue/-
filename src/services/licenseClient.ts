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

export function getCachedLicense(): PublicLicenseStatus | null {
  try {
    const raw = localStorage.getItem(LOCAL_LICENSE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PublicLicenseStatus;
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
  try {
    const res = await fetch('/api/license/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceFingerprint,
        phone: phone || cached?.phone,
      }),
    });
    if (!res.ok) {
      if (cached) return cached;
      throw new Error('تعذر فحص حالة الاشتراك');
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
      adminWhatsapp: '773143897',
    };
  }
}

export async function startFreeTrial(ownerName: string, phone: string): Promise<PublicLicenseStatus> {
  const deviceFingerprint = await getDeviceFingerprint();
  const res = await fetch('/api/license/start-trial', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerName, phone, deviceFingerprint }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.messageAr || 'تعذر بدء الفترة المجانية');
  }
  const status = data as PublicLicenseStatus;
  saveCachedLicense(status);
  return status;
}

export async function activateLicenseCode(
  ownerName: string,
  phone: string,
  activationCode: string
): Promise<PublicLicenseStatus> {
  const deviceFingerprint = await getDeviceFingerprint();
  const res = await fetch('/api/license/activate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerName, phone, deviceFingerprint, activationCode }),
  });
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
  const res = await fetch('/api/admin/status', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error('تعذر جلب حالة الأدمن');
  return (await res.json()) as AdminStatusResponse;
}

export async function claimAdminPasscode(passcode: string): Promise<string> {
  const res = await fetch('/api/admin/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.messageAr || 'تعذر تعيين كلمة المرور');
  return data.token as string;
}

export async function loginAdmin(passcode: string): Promise<string> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.messageAr || 'كلمة مرور الأدمن غير صحيحة');
  return data.token as string;
}

export async function listAdminLicenses(token: string): Promise<{
  records: AdminLicenseRecord[];
  issuedCodes: AdminIssuedCode[];
}> {
  const res = await fetch('/api/admin/licenses', {
    headers: { Authorization: `Bearer ${token}` },
  });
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
  const res = await fetch('/api/admin/generate-code', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ phone, durationDays, note }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.messageAr || 'تعذر توليد الكود');
  return data;
}

export async function adminUpdateLicense(
  token: string,
  recordId: string,
  action: 'expire_now' | 'grant_year'
): Promise<void> {
  const res = await fetch('/api/admin/update-license', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ recordId, action }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.messageAr || 'تعذر التحديث');
}
