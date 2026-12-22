import React, { useRef, useState } from 'react';
import { KeyRound, Phone, ShieldCheck, User, Wrench } from 'lucide-react';
import {
  PublicLicenseStatus,
  activateLicenseCode,
  startFreeTrial,
} from '../services/licenseClient';

interface Props {
  initialOwnerName?: string;
  initialPhone?: string;
  onSuccess: (license: PublicLicenseStatus) => void;
  onOpenAdminPanel: () => void;
  onOpenGuide?: () => void;
}

export const RegistrationScreen: React.FC<Props> = ({
  initialOwnerName = '',
  initialPhone = '',
  onSuccess,
  onOpenAdminPanel,
  onOpenGuide,
}) => {
  const [ownerName, setOwnerName] = useState(initialOwnerName);
  const [phone, setPhone] = useState(initialPhone);
  const [activationCode, setActivationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleIconTap = () => {
    clickCountRef.current += 1;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      onOpenAdminPanel();
      return;
    }
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 3000);
  };

  const handleStartTrial = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!ownerName.trim() || !phone.trim()) {
      setErrorMsg('أدخل اسم صاحب الورشة ورقم التلفون أولاً');
      return;
    }
    setLoading(true);
    try {
      const status = await startFreeTrial(ownerName.trim(), phone.trim());
      onSuccess(status);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر بدء الفترة المجانية');
    } finally {
      setLoading(false);
    }
  };

  const handleActivateWithCode = async () => {
    setErrorMsg('');
    if (!ownerName.trim() || !phone.trim() || !activationCode.trim()) {
      setErrorMsg('أدخل اسم صاحب الورشة ورقم التلفون وكود التفعيل');
      return;
    }
    setLoading(true);
    try {
      const status = await activateLicenseCode(
        ownerName.trim(),
        phone.trim(),
        activationCode.trim()
      );
      onSuccess(status);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'كود التفعيل غير صحيح');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F14] text-slate-100 flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-md w-full bg-[#131A22] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
        {/* Repair Icon + Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <button
            type="button"
            onClick={handleIconTap}
            className="w-20 h-20 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 hover:bg-amber-500/20 transition-colors cursor-pointer"
            aria-label="أيقونة الإصلاح"
          >
            <Wrench className="w-10 h-10" />
          </button>
          <div>
            <h1 className="text-3xl font-extrabold text-amber-400">دكتور هايس</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              تسجيل الورشة · فحص هايس، هيلوكس، كورولا، لاندكروزر، كيا، هيونداي
            </p>
          </div>
        </div>

        <form onSubmit={handleStartTrial} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-200">اسم صاحب الورشة</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="مثال: المهندس أبو محمد"
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-xl pr-10 pl-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-200">رقم التلفون</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
              <input
                type="tel"
                required
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="77xxxxxxx"
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-xl pr-10 pl-4 py-3 text-sm font-mono-tech text-right text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Code Input Field */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <label className="block text-sm font-bold text-slate-200">كود التفعيل السنوي (إن وجد)</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
              <input
                type="text"
                dir="ltr"
                value={activationCode}
                onChange={(e) => setActivationCode(e.target.value.toUpperCase())}
                placeholder="حقل إدخال الكود هنا..."
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-xl pr-10 pl-4 py-3 text-sm font-mono-tech text-right text-amber-300 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/40 rounded-xl text-xs sm:text-sm font-bold text-rose-300">
              {errorMsg}
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            {activationCode.trim() ? (
              <button
                type="button"
                disabled={loading}
                onClick={handleActivateWithCode}
                className="w-full min-h-[52px] flex items-center justify-center gap-2 bg-emerald-600 text-white font-extrabold rounded-xl hover:bg-emerald-500 transition-colors cursor-pointer disabled:opacity-50"
              >
                <ShieldCheck className="w-5 h-5" />
                {loading ? 'جاري التحقق من الكود...' : 'تفعيل الاشتراك السنوي'}
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[52px] flex items-center justify-center gap-2 bg-amber-500 text-slate-950 font-extrabold rounded-xl hover:bg-amber-400 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Wrench className="w-5 h-5" />
                {loading ? 'جاري التسجيل...' : 'تسجيل وبدء 15 يوم مجاناً'}
              </button>
            )}
          </div>
        </form>

        <div className="p-3.5 bg-[#0B0F14] border border-slate-800 rounded-xl text-xs text-slate-400 leading-relaxed text-center">
          التطبيق مجاني لمدة 15 يوماً مرة واحدة فقط لكل جهاز أو رقم تلفون.
          <br />
          للاشتراك السنوي التواصل واتس: <span className="font-mono-tech font-bold text-amber-400">773143897</span>
        </div>

        {onOpenGuide && (
          <button
            type="button"
            onClick={onOpenGuide}
            className="w-full min-h-[44px] py-2 text-xs sm:text-sm font-bold text-amber-300 hover:text-amber-200 underline underline-offset-4 cursor-pointer"
          >
            عرض دليل المستخدم التوضيحي مرة ثانية
          </button>
        )}
      </div>
    </div>
  );
};
