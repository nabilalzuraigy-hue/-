import React, { useRef, useState } from 'react';
import { KeyRound, MessageCircle, ShieldAlert, Wrench } from 'lucide-react';
import { PublicLicenseStatus, activateLicenseCode } from '../services/licenseClient';

interface Props {
  license: PublicLicenseStatus;
  onActivated: (license: PublicLicenseStatus) => void;
  onOpenAdminPanel: () => void;
}

export const TrialExpiredModal: React.FC<Props> = ({
  license,
  onActivated,
  onOpenAdminPanel,
}) => {
  const [ownerName, setOwnerName] = useState(license.ownerName || '');
  const [phone, setPhone] = useState(license.phone || '');
  const [code, setCode] = useState('');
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

  const adminWa = license.adminWhatsapp || '773143897';
  const waMessage = encodeURIComponent(
    `السلام عليكم، انتهت الفترة المجانية لتطبيق دكتور هايس وأريد تفعيل الاشتراك السنوي.\nاسم صاحب الورشة: ${ownerName || 'غير محدد'}\nرقم التلفون: ${phone || 'غير محدد'}`
  );
  const waHref = `https://wa.me/967${adminWa}?text=${waMessage}`;

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!ownerName.trim() || !phone.trim() || !code.trim()) {
      setErrorMsg('أدخل الاسم ورقم التلفون وكود التفعيل');
      return;
    }
    setLoading(true);
    try {
      const next = await activateLicenseCode(ownerName.trim(), phone.trim(), code.trim());
      onActivated(next);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'كود التفعيل غير صحيح');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F14] text-slate-100 flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-lg w-full bg-[#131A22] border border-rose-500/40 rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xl">
        <div className="flex items-start gap-4">
          <button
            type="button"
            onClick={handleIconTap}
            className="w-14 h-14 rounded-xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0 cursor-pointer"
            aria-label="تنبيه انتهاء التجربة"
          >
            <ShieldAlert className="w-8 h-8" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-rose-300">
              انتهت الفترة المجانية لتفعيل اشتراكك السنوي
            </h1>
            <p className="text-sm text-slate-300 mt-1 leading-relaxed">
              انتهت مدة الـ 15 يوماً المجانية لهذا الجهاز أو رقم التلفون. لتفعيل اشتراكك السنوي في تطبيق{' '}
              <strong className="text-amber-400">دكتور هايس</strong>، التواصل بالواتس{' '}
              <span className="font-mono-tech font-bold text-amber-300">{adminWa}</span>
            </p>
          </div>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[52px] flex items-center justify-center gap-2 bg-emerald-600 text-white font-extrabold rounded-xl hover:bg-emerald-500 transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
          التواصل بالواتس {adminWa} لتفعيل الاشتراك السنوي
        </a>

        <form onSubmit={handleActivate} className="space-y-3 pt-3 border-t border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">اسم صاحب الورشة</label>
              <input
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">رقم التلفون</label>
              <input
                required
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-xl px-3 py-2.5 text-sm font-mono-tech text-right text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">أدخل كود التفعيل السنوي</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
              <input
                required
                dir="ltr"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="حقل إدخال الكود هنا..."
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-xl pr-10 pl-4 py-3 text-sm font-mono-tech text-right text-amber-300 placeholder:text-slate-500"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/40 rounded-xl text-xs font-bold text-rose-300">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[50px] flex items-center justify-center gap-2 bg-amber-500 text-slate-950 font-extrabold rounded-xl hover:bg-amber-400 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Wrench className="w-5 h-5" />
            {loading ? 'جاري التفعيل...' : 'تفعيل الاشتراك السنوي الآن'}
          </button>
        </form>
      </div>
    </div>
  );
};
