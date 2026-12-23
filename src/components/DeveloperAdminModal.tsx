import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Lock,
  LogIn,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  AdminBackendMode,
  AdminIssuedCode,
  AdminLicenseRecord,
  adminUpdateLicense,
  claimAdminPasscode,
  generateAnnualCode,
  getAdminStatus,
  listAdminLicenses,
  loginAdmin,
  signInDeveloperAdminWithGoogle,
  signOutDeveloperAdmin,
} from '../services/licenseClient';

interface Props {
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onRefreshAppLicense: () => Promise<void>;
  onClose: () => void;
}

export const DeveloperAdminModal: React.FC<Props> = ({
  adminToken,
  onSetAdminToken,
  onRefreshAppLicense,
  onClose,
}) => {
  const [backendMode, setBackendMode] = useState<AdminBackendMode>('firebase-free');
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [adminWhatsapp, setAdminWhatsapp] = useState('773143897');
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [loading, setLoading] = useState(false);

  // Code Generator
  const [targetPhone, setTargetPhone] = useState('');
  const [durationDays, setDurationDays] = useState(365);
  const [note, setNote] = useState('');
  const [generatedCode, setGeneratedCode] = useState<{ code: string; phone: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Licenses List
  const [records, setRecords] = useState<AdminLicenseRecord[]>([]);
  const [issuedCodes, setIssuedCodes] = useState<AdminIssuedCode[]>([]);

  const loadStatusAndData = async (tok: string | null) => {
    setCheckingStatus(true);
    setAuthError('');
    try {
      const st = await getAdminStatus(tok || undefined);
      setBackendMode(st.mode);
      setConfigured(st.configured);
      setAdminWhatsapp(st.adminWhatsapp || '773143897');

      if (st.mode === 'firebase-free' && st.authenticated && !tok) {
        onSetAdminToken('firebase-admin-session');
        return;
      }

      if (tok && st.authenticated) {
        const list = await listAdminLicenses(tok, st.mode);
        setRecords(list.records);
        setIssuedCodes(list.issuedCodes);
      } else if (tok && !st.authenticated) {
        onSetAdminToken(null);
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'تعذر تحميل بيانات لوحة الأدمن حالياً'
      );
    } finally {
      setCheckingStatus(false);
    }
  };

  useEffect(() => {
    void loadStatusAndData(adminToken);
  }, [adminToken]);

  const handleGoogleAdminSignIn = async () => {
    setAuthError('');
    setLoading(true);
    try {
      const tok = await signInDeveloperAdminWithGoogle();
      onSetAdminToken(tok);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'تعذر تسجيل الدخول بحساب Google المطور'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLockPanel = async () => {
    if (backendMode === 'firebase-free') {
      await signOutDeveloperAdmin();
    }
    onSetAdminToken(null);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passcode.trim()) {
      setAuthError('أدخل كلمة مرور الأدمن أولاً');
      return;
    }
    setLoading(true);
    try {
      const token =
        configured === false
          ? await claimAdminPasscode(passcode)
          : await loginAdmin(passcode);
      onSetAdminToken(token);
      setPasscode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'تعذر التحقق من كلمة المرور');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !targetPhone.trim()) return;
    setAuthError('');
    setLoading(true);
    try {
      const res = await generateAnnualCode(
        adminToken,
        targetPhone.trim(),
        durationDays,
        note,
        backendMode
      );
      setGeneratedCode({ code: res.code, phone: res.normalizedPhone });
      setCopied(false);
      await loadStatusAndData(adminToken);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'تعذر توليد الكود');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedCode) return;
    try {
      await navigator.clipboard.writeText(generatedCode.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleAction = async (recordId: string, action: 'expire_now' | 'grant_year') => {
    if (!adminToken) return;
    await adminUpdateLicense(adminToken, recordId, action, backendMode);
    await loadStatusAndData(adminToken);
    await onRefreshAppLicense();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#131A22] border border-slate-700 rounded-2xl max-w-3xl w-full p-6 space-y-6 my-8"
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-start gap-2.5 min-w-0">
            <ShieldCheck className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-100 leading-snug">
                لوحة الأدمن المطور — دكتور هايس
              </h2>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {backendMode === 'firebase-free'
                  ? 'وضع الخطة المجانية (Firestore + حساب Google المطور — بدون خادم مدفوع) · رقم الأدمن '
                  : 'توليد أكواد التفعيل السنوية المرتبطة برقم الأدمن '}
                <span className="font-mono-tech text-amber-300">{adminWhatsapp}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] shrink-0 flex items-center justify-center bg-slate-800 rounded-lg text-slate-300 hover:bg-slate-700 cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!adminToken ? (
          backendMode === 'firebase-free' ? (
            <div className="space-y-4 max-w-md mx-auto py-4 text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-400 mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-extrabold text-slate-100">
                  دخول الأدمن المطور (الخطة المجانية)
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  سجّل الدخول بحساب Google المطور لإصدار أكواد التفعيل السنوية وإدارة الورش المسجلة مباشرة من قاعدة البيانات المجانية دون الحاجة لخادم Cloud Run مدفوع.
                </p>
              </div>

              {authError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/40 rounded-xl text-xs font-bold text-rose-300 text-right">
                  {authError}
                </div>
              )}

              <button
                type="button"
                onClick={() => void handleGoogleAdminSignIn()}
                disabled={loading || checkingStatus}
                className="w-full min-h-[50px] flex items-center justify-center gap-2 bg-amber-500 text-slate-950 font-extrabold rounded-xl hover:bg-amber-400 cursor-pointer disabled:opacity-50"
              >
                <LogIn className="w-5 h-5" />
                {loading
                  ? 'جاري تسجيل الدخول...'
                  : checkingStatus
                  ? 'جاري الفحص...'
                  : 'تسجيل دخول الأدمن بحساب Google'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-4 max-w-md mx-auto py-4">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                <Lock className="w-4 h-4" />
                <span>
                  {configured === false
                    ? 'تعيين كلمة مرور الأدمن المطور لأول مرة'
                    : 'أدخل كلمة مرور الأدمن المطور للدخول'}
                </span>
              </div>

              <input
                type="password"
                required
                dir="ltr"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="كلمة مرور الأدمن..."
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-xl px-4 py-3 text-sm font-mono-tech text-slate-100 focus:border-amber-500 focus:outline-none"
              />

              {authError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/40 rounded-lg text-xs font-bold text-rose-300">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || checkingStatus}
                className="w-full min-h-[48px] bg-amber-500 text-slate-950 font-extrabold rounded-xl hover:bg-amber-400 cursor-pointer disabled:opacity-50"
              >
                {loading
                  ? 'جاري التحقق...'
                  : checkingStatus
                  ? 'جاري فحص الخادم...'
                  : configured === false
                  ? 'حفظ كلمة المرور والدخول'
                  : 'دخول لوحة الأدمن'}
              </button>
            </form>
          )
        ) : (
          <div className="space-y-6">
            {/* Code Generator Box */}
            <form onSubmit={handleGenerate} className="bg-[#0B0F14] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-slate-100 flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-amber-400" />
                  توليد كود تفعيل سنوي جديد
                </h3>
                <button
                  type="button"
                  onClick={() => void handleLockPanel()}
                  className="text-xs text-slate-400 hover:text-rose-300 cursor-pointer"
                >
                  قفل اللوحة
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">رقم تلفون صاحب الورشة</label>
                  <input
                    required
                    dir="ltr"
                    value={targetPhone}
                    onChange={(e) => setTargetPhone(e.target.value)}
                    placeholder="77xxxxxxx"
                    className="w-full bg-[#131A22] border border-slate-700 rounded-lg px-3 py-2.5 text-sm font-mono-tech text-right text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">اسم الورشة / ملاحظة</label>
                  <input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="اختياري"
                    className="w-full bg-[#131A22] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">مدة الاشتراك (يوم)</label>
                  <input
                    type="number"
                    min={1}
                    max={1825}
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full bg-[#131A22] border border-slate-700 rounded-lg px-3 py-2.5 text-sm font-mono-tech text-slate-100"
                  />
                </div>
              </div>

              {authError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/40 rounded-lg text-xs font-bold text-rose-300">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="min-h-[46px] px-6 py-2.5 bg-amber-500 text-slate-950 font-extrabold text-sm rounded-lg hover:bg-amber-400 cursor-pointer"
              >
                {loading ? 'جاري التوليد...' : 'توليد كود التفعيل'}
              </button>

              {generatedCode && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/40 rounded-xl flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-emerald-300 font-bold">
                      كود التفعيل السنوي للرقم {generatedCode.phone}:
                    </div>
                    <div className="font-mono-tech text-xl font-extrabold text-white mt-1" dir="ltr">
                      {generatedCode.code}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 text-slate-100 text-xs font-bold rounded-lg hover:bg-slate-700 cursor-pointer"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'تم النسخ' : 'نسخ الكود'}
                    </button>
                    <a
                      href={`https://wa.me/967${generatedCode.phone}?text=${encodeURIComponent(
                        `مرحباً، هذا كود تفعيل الاشتراك السنوي لتطبيق دكتور هايس الخاص برقمك (${generatedCode.phone}):\n${generatedCode.code}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-500"
                    >
                      <MessageCircle className="w-4 h-4" />
                      إرسال واتساب
                    </a>
                  </div>
                </div>
              )}
            </form>

            {/* Registered Devices & Trials Table */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-100">الأجهزة والتجارب المسجلة ({records.length})</h3>
                <button
                  type="button"
                  onClick={() => void loadStatusAndData(adminToken)}
                  className="flex items-center gap-1.5 text-xs text-amber-400 hover:underline cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  تحديث
                </button>
              </div>

              {records.length === 0 ? (
                <p className="text-sm text-slate-400">لا توجد ورش مسجلة بعد.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {records.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3.5 bg-[#0B0F14] border border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <div className="font-bold text-slate-100">
                          {rec.ownerName} · <span className="font-mono-tech text-amber-300">{rec.phone}</span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5 font-mono-tech">
                          بصمة: {rec.fingerprints[0]?.slice(0, 12)}... · الحالة:{' '}
                          <span
                            className={
                              rec.computedStatus === 'active'
                                ? 'text-emerald-400 font-bold'
                                : rec.computedStatus === 'trial'
                                ? 'text-amber-300 font-bold'
                                : 'text-rose-400 font-bold'
                            }
                          >
                            {rec.computedStatus === 'active'
                              ? `مفعل (${rec.daysRemaining} يوم)`
                              : rec.computedStatus === 'trial'
                              ? `تجريبي (${rec.daysRemaining} يوم)`
                              : 'منتهي'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setTargetPhone(rec.phone)}
                          className="px-3 py-1.5 bg-slate-800 text-slate-200 text-xs font-bold rounded-lg hover:bg-slate-700 cursor-pointer"
                        >
                          إصدار كود
                        </button>
                        {rec.computedStatus !== 'expired' ? (
                          <button
                            type="button"
                            onClick={() => void handleAction(rec.id, 'expire_now')}
                            className="px-3 py-1.5 bg-rose-600/20 border border-rose-500/40 text-rose-300 text-xs font-bold rounded-lg hover:bg-rose-600/30 cursor-pointer"
                          >
                            إنهاء التجربة
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleAction(rec.id, 'grant_year')}
                            className="px-3 py-1.5 bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold rounded-lg hover:bg-emerald-600/30 cursor-pointer"
                          >
                            تفعيل سنة
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {issuedCodes.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-bold text-sm text-slate-300">آخر الأكواد المصدرة ({issuedCodes.length})</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                  {issuedCodes.slice(0, 10).map((c) => (
                    <div
                      key={c.code}
                      className="p-2.5 bg-[#0B0F14] border border-slate-800 rounded-lg text-xs flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-mono-tech font-bold text-amber-300" dir="ltr">
                          {c.code}
                        </div>
                        <div className="text-slate-400">
                          {c.normalizedPhone} {c.note ? `· ${c.note}` : ''}
                        </div>
                      </div>
                      <span className={c.usedAt ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                        {c.usedAt ? 'مستخدم' : 'جاهز'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
