import React, { useState } from 'react';
import { KeyRound, MessageCircle, ShieldCheck, UserCheck } from 'lucide-react';
import { User } from 'firebase/auth';
import { getDtcAuditStats, getPerVehicleAuditStats } from '../data/dtcDatabase';
import { getPidAuditStats } from '../services/toyotaCommands';
import { HIACE_PARTS_IMAGES } from '../data/partsImages';
import { PublicLicenseStatus, activateLicenseCode } from '../services/licenseClient';

interface Props {
  workshopName: string;
  engineerName: string;
  autoConnectEnabled: boolean;
  firebaseUser: User | null;
  license?: PublicLicenseStatus | null;
  onUpdateLicense?: (next: PublicLicenseStatus) => void;
  onSaveProfile: (workshopName: string, engineerName: string, autoConnectEnabled: boolean) => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
}

export const SettingsAndVerificationScreen: React.FC<Props> = ({
  workshopName,
  engineerName,
  autoConnectEnabled,
  firebaseUser,
  license,
  onUpdateLicense,
  onSaveProfile,
  onGoogleSignIn,
  onGoogleSignOut,
}) => {
  const [wName, setWName] = useState(workshopName);
  const [eName, setEName] = useState(engineerName);
  const [savedNotice, setSavedNotice] = useState('');
  const [activationCode, setActivationCode] = useState('');
  const [activating, setActivating] = useState(false);
  const [licenseError, setLicenseError] = useState('');
  const [licenseSuccess, setLicenseSuccess] = useState('');

  const dtcStats = getDtcAuditStats();
  const perVehicleStats = getPerVehicleAuditStats();
  const pidStats = getPidAuditStats();
  const totalImages = HIACE_PARTS_IMAGES.length * 3;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveProfile(wName.trim() || workshopName, eName.trim() || engineerName, autoConnectEnabled);
    setSavedNotice('تم حفظ بيانات الورشة.');
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!license?.phone || !activationCode.trim()) {
      setLicenseError('أدخل كود التفعيل السنوي أولاً');
      return;
    }
    setLicenseError('');
    setLicenseSuccess('');
    setActivating(true);
    try {
      const next = await activateLicenseCode(
        license.ownerName || eName || workshopName,
        license.phone,
        activationCode.trim()
      );
      setActivationCode('');
      setLicenseSuccess('تم تفعيل الاشتراك السنوي بنجاح');
      onUpdateLicense?.(next);
    } catch (err) {
      setLicenseError(err instanceof Error ? err.message : 'كود التفعيل غير صحيح');
    } finally {
      setActivating(false);
    }
  };

  const adminWa = license?.adminWhatsapp || '773143897';
  const waHref = `https://wa.me/967${adminWa}?text=${encodeURIComponent(
    `السلام عليكم، أريد تفعيل اشتراكي السنوي في تطبيق دكتور هايس.\nالاسم: ${license?.ownerName || eName}\nرقم التلفون: ${license?.phone || ''}`
  )}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-100">إعدادات الورشة وجدول التحقق</h1>

      {license && (
        <section className="bg-[#131A22] border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-bold text-slate-100">حالة الاشتراك والترخيص</h2>
            </div>
            <span
              className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                license.status === 'active'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
              }`}
            >
              {license.status === 'active'
                ? `اشتراك سنوي مفعل · متبقي ${license.daysRemaining} يوم`
                : `فترة مجانية · متبقي ${license.daysRemaining} يوم`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="bg-[#0B0F14] border border-slate-800 rounded-lg px-4 py-3">
              <div className="text-xs text-slate-400">اسم صاحب الورشة</div>
              <div className="font-bold text-slate-100 mt-0.5">{license.ownerName || eName}</div>
            </div>
            <div className="bg-[#0B0F14] border border-slate-800 rounded-lg px-4 py-3">
              <div className="text-xs text-slate-400">رقم التلفون المسجل</div>
              <div className="font-bold text-slate-100 font-mono-tech mt-0.5" dir="ltr">
                {license.phone || 'غير مسجل'}
              </div>
            </div>
          </div>

          {license.status !== 'active' && (
            <form onSubmit={handleActivate} className="space-y-3 pt-1">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  value={activationCode}
                  onChange={(e) => setActivationCode(e.target.value)}
                  placeholder="حقل إدخال الكود هنا..."
                  dir="ltr"
                  className="flex-1 bg-[#0B0F14] border border-slate-700 rounded-lg px-4 py-2.5 text-sm font-mono-tech text-slate-100 placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={activating}
                  className="px-5 py-2.5 bg-amber-500 text-slate-950 font-extrabold text-sm rounded-lg hover:bg-amber-400 disabled:opacity-60 cursor-pointer shrink-0"
                >
                  {activating ? 'جاري التفعيل...' : 'تفعيل الاشتراك السنوي'}
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white font-bold text-sm rounded-lg hover:bg-emerald-500 shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  واتساب {adminWa}
                </a>
              </div>
              {licenseError && <div className="text-sm text-rose-400 font-semibold">{licenseError}</div>}
              {licenseSuccess && <div className="text-sm text-emerald-400 font-semibold">{licenseSuccess}</div>}
            </form>
          )}
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workshop Info */}
        <form onSubmit={handleSave} className="bg-[#131A22] border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-100">بيانات الورشة والتقارير</h2>
          <div>
            <label className="block text-xs text-slate-400 mb-1">اسم الورشة</label>
            <input
              value={wName}
              onChange={(e) => setWName(e.target.value)}
              className="w-full bg-[#0B0F14] border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">اسم المهندس</label>
            <input
              value={eName}
              onChange={(e) => setEName(e.target.value)}
              className="w-full bg-[#0B0F14] border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-slate-100"
            />
          </div>

          <div className="flex items-center justify-between bg-[#0B0F14] border border-slate-800 rounded-lg p-3.5">
            <span className="font-bold text-sm text-slate-200">اتصال تلقائي بالقطعة</span>
            <button
              type="button"
              onClick={() => onSaveProfile(wName, eName, !autoConnectEnabled)}
              className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                autoConnectEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-200'
              }`}
            >
              {autoConnectEnabled ? 'تشغيل' : 'إيقاف'}
            </button>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 cursor-pointer"
          >
            حفظ الإعدادات
          </button>
          {savedNotice && <div className="text-sm text-emerald-400 font-semibold">{savedNotice}</div>}
        </form>

        {/* Workshop Account */}
        <div className="bg-[#131A22] border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-slate-100">حساب المهندس</h2>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            سجل دخولك بحساب قوقل لحفظ سجل باصاتك وفحوصاتك وتصحيحاتك باسمك والرجوع لها من أي جهاز.
          </p>
          {firebaseUser ? (
            <div className="space-y-3">
              <div className="p-3 bg-[#0B0F14] border border-slate-800 rounded-lg text-sm">
                <div className="font-bold text-slate-100">{firebaseUser.displayName || 'حساب المهندس'}</div>
                <div className="text-xs text-slate-400 font-mono-tech">{firebaseUser.email}</div>
              </div>
              <button
                onClick={onGoogleSignOut}
                className="px-5 py-2.5 bg-slate-800 text-slate-200 font-bold text-sm rounded-lg hover:bg-slate-700 cursor-pointer"
              >
                تسجيل الخروج
              </button>
            </div>
          ) : (
            <button
              onClick={onGoogleSignIn}
              className="px-6 py-3 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 cursor-pointer"
            >
              تسجيل الدخول بحساب قوقل
            </button>
          )}
        </div>
      </div>

      {/* Section 12.10: Verification Audit Table */}
      <section className="bg-[#131A22] border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-extrabold text-slate-100">جدول التحقق من دقة قاعدة البيانات والأوامر</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3">البند</th>
                <th className="py-2.5 px-3">العدد</th>
                <th className="py-2.5 px-3">الحالة والملاحظة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              <tr>
                <td className="py-3 px-3 font-bold">عدد الأكواد الكلي (DTC)</td>
                <td className="py-3 px-3 font-mono-tech font-bold text-amber-400">{dtcStats.total}</td>
                <td className="py-3 px-3 text-slate-300">شامل المحرك والجير و ABS والإيرباق والدبة وتويوتا P1xxx</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-bold">عدد الأكواد المؤكدة 100%</td>
                <td className="py-3 px-3 font-mono-tech font-bold text-emerald-400">{dtcStats.confirmed}</td>
                <td className="py-3 px-3 text-slate-300">موثقة حسب SAE J2012 ووثائق تويوتا هايس</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-bold">عدد الأكواد غير المؤكدة</td>
                <td className="py-3 px-3 font-mono-tech font-bold text-amber-300">{dtcStats.unconfirmed}</td>
                <td className="py-3 px-3 text-slate-300">معلمة في الواجهة بعلامة صفراء للمراجعة اليدوية</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-bold">الأكواد التي لها سنة صنع ومحرك واضح</td>
                <td className="py-3 px-3 font-mono-tech font-bold text-emerald-400">
                  {dtcStats.withModelAndEngine} / {dtcStats.total}
                </td>
                <td className="py-3 px-3 text-slate-300">ربط كامل بالموديل والمحرك</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-bold">الأكواد الناقصة</td>
                <td className="py-3 px-3 font-mono-tech font-bold text-emerald-400">{dtcStats.missingFields}</td>
                <td className="py-3 px-3 text-slate-300">صفر نواقص في الحقول الإجبارية</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-bold">باراميترات البيانات الحية (PID) المؤكدة</td>
                <td className="py-3 px-3 font-mono-tech font-bold text-emerald-400">
                  {pidStats.confirmed} من {pidStats.total}
                </td>
                <td className="py-3 px-3 text-slate-300">
                  0105 و 010C و 010D و 0142 و 0123 مؤكدة؛ و {pidStats.unconfirmed} تحتاج تأكيد حسب الموديل
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-bold">الصور التوضيحية المدمجة للقطع</td>
                <td className="py-3 px-3 font-mono-tech font-bold text-amber-300">{totalImages} صورة توضيحية</td>
                <td className="py-3 px-3 text-slate-300">
                  0 صور حقيقية خارجية · {totalImages} رسم توضيحي داخلي (3 لكل قطعة من 11 قطعة) مع تنبيه واضح للزبون
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Per-Vehicle DTC Verification Table */}
      <section className="bg-[#131A22] border border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-100">جدول التحقق للأكواد حسب نوع السيارة</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3">السيارة</th>
                <th className="py-2.5 px-3">إجمالي الأكواد</th>
                <th className="py-2.5 px-3">الأكواد المؤكدة</th>
                <th className="py-2.5 px-3">غير مؤكدة (علامة صفراء)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {perVehicleStats.map((row) => (
                <tr key={`${row.brand}_${row.model}`}>
                  <td className="py-3 px-3 font-bold text-slate-100">
                    {row.nameAr} <span className="font-mono-tech text-xs text-slate-400">({row.brand} {row.model})</span>
                  </td>
                  <td className="py-3 px-3 font-mono-tech font-bold text-amber-400">{row.total}</td>
                  <td className="py-3 px-3 font-mono-tech font-bold text-emerald-400">{row.confirmed}</td>
                  <td className="py-3 px-3 font-mono-tech font-bold text-amber-300">{row.unconfirmed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
