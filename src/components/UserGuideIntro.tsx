import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Brain,
  Car,
  CheckCircle2,
  Cpu,
  FileText,
  KeyRound,
  MessageCircle,
  Plug,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { DTC_DATABASE, getDtcAuditStats } from '../data/dtcDatabase';

interface Props {
  onContinueToRegistration: () => void;
  onOpenAdminPanel: () => void;
}

const GUIDE_VEHICLES = [
  { name: 'هايس', eng: '1KD-FTV · ديزل', year: '2013–2024', note: 'الخيار الأساسي · 96 كوداً مؤكداً' },
  { name: 'هيلوكس', eng: '1GD-FTV · ديزل حديث', year: '2016–2024', note: '2KD / 1GD / 2TR بترول وديزل' },
  { name: 'كورولا', eng: '1ZR-FE · بترول 1.6', year: '2014–2022', note: '1ZR-FE / 2ZR-FE بترول' },
  { name: 'لاندكروزر', eng: '1VD-FTV · ديزل V8', year: '2012–2022', note: '1VD-FTV ديزل / 1UR-FE بترول' },
  { name: 'كيا', eng: 'GDI · حقن مباشر', year: '2013–2022', note: 'فحص أعطال محركات GDI' },
  { name: 'هيونداي', eng: 'GDI · حقن مباشر', year: '2013–2022', note: 'فحص أعطال محركات GDI' },
];

const buildSteps = (confirmedCount: number, totalCount: number, unconfirmedCount: number) => [
  {
    id: 0,
    num: '01',
    shortLabel: 'اختيار السيارة',
    title: 'اختر نوع السيارة والمحرك قبل الفحص',
    subtitle:
      'تحديد نوع السيارة (هايس، هيلوكس، كورولا، لاندكروزر، كيا، هيونداي) مع المحرك بترول أو ديزل يمنع اختلاط أكواد الأعطال بين الموديلات.',
    tips: [
      'تويوتا هايس هو الخيار الأساسي وجاهز مباشرة بكل أكواده.',
      'عند اختيار أي سيارة تظهر فقط أكوادها ومحركاتها وقطعها.',
      'أضف بيانات باص الزبون مرة واحدة واحفظ سجل صيانته.',
    ],
  },
  {
    id: 1,
    num: '02',
    shortLabel: 'القطعة والأعطال',
    title: 'اشبك القطعة تحت الطبلون واقرأ الأعطال',
    subtitle:
      'شغّل المفتاح بدون تشغيل المحرك، واشبك القطعة المناسبة لقراءة الأعطال والبيانات الحية أو برمجة البخاخات وتنظيف دبة الشكمان المقفلة.',
    tips: [
      'ELM327 لقراءة الأعطال والقراءة الحية ومسح الأعطال بأمان.',
      'ThinkDiag لبرمجة البخاخات الديزل وتنظيف دبة الشكمان المقفلة.',
      'بوابة أمان تحفظ كمبيوتر السيارة أثناء البرمجة والتعديل.',
    ],
  },
  {
    id: 2,
    num: '03',
    shortLabel: 'الأكواد والتصحيح',
    title:
      unconfirmedCount > 0
        ? `يفحص ${confirmedCount} كوداً مؤكداً ويميز الأكواد الصفراء`
        : `يفحص ${confirmedCount} كوداً مؤكداً وموثقاً بالكامل`,
    subtitle:
      unconfirmedCount > 0
        ? `قاعدة البيانات تفحص ${confirmedCount} كوداً مؤكداً من أصل ${totalCount} كوداً، بينما تظهر ${unconfirmedCount} أكواد باللون الأصفر لأنها تحتاج إلى تأكيد وفحص يدوي قبل تغيير أي قطعة.`
        : `تم التحقق من جميع الأكواد (${confirmedCount} من أصل ${totalCount}) من المصادر الرسمية لكل السيارات المدعومة، وأي كود غير مسجل لموديل محدد يظهر باللون الأصفر للمراجعة اليدوية.`,
    tips:
      unconfirmedCount > 0
        ? [
            `${confirmedCount} كوداً مؤكداً جاهزاً للتشخيص الفوري (منها 88 كوداً مؤكداً لهايس).`,
            `الأكواد باللون الأصفر (${unconfirmedCount} كوداً) تحتاج إلى تأكيد وفحص يدوي مثل: P1251، P1226، P1228، C1201، P2002، P1326.`,
            'في الأعطال المحيّرة يرتب الذكاء أقرب 3 أسباب مع حفظ خبرة ورشتك.',
          ]
        : [
            `${confirmedCount} كوداً مؤكداً 100% من المصادر الرسمية (منها 96 كوداً لتويوتا هايس).`,
            'تم التحقق وتثبيت الأكواد التخصصية (P1251، P1226، P1228، P1272، C0220، C1201، P1326).',
            'في الأعطال المحيّرة يرتب الذكاء أقرب 3 أسباب مع حفظ خبرة ورشتك.',
          ],
  },
  {
    id: 3,
    num: '04',
    shortLabel: 'التقارير والتجربة',
    title: 'تقارير جاهزة للزبون + 15 يوماً مجاناً',
    subtitle:
      'اطبع تقرير الفحص أو أرسله مباشرة عبر الواتس للزبون، وابدأ الآن بتسجيل اسمك ورقم تلفونك لتفعيل 15 يوماً مجاناً كاملة.',
    tips: [
      'ملخص فحص واضح للزبون يوضّح الأعطال وما تم إصلاحه.',
      'ابدأ الآن بفترة مجانية لمدة 15 يوماً ثم فعّل الاشتراك السنوي.',
      'تفعيل الاشتراك السنوي لاحقاً عبر كود التفعيل أو واتساب 773143897.',
    ],
  },
];

export const UserGuideIntro: React.FC<Props> = ({
  onContinueToRegistration,
  onOpenAdminPanel,
}) => {
  const auditStats = useMemo(() => getDtcAuditStats(), []);
  const steps = useMemo(
    () => buildSteps(auditStats.confirmed, auditStats.total, auditStats.unconfirmed),
    [auditStats.confirmed, auditStats.total, auditStats.unconfirmed]
  );

  const highlightedDtcs = useMemo(() => {
    const unconfirmed = DTC_DATABASE.filter((item) => item.verificationStatus !== 'مؤكد');
    if (unconfirmed.length > 0) {
      const seen = new Set<string>();
      const list: { code: string; titleAr: string }[] = [];
      for (const item of unconfirmed) {
        if (!seen.has(item.code)) {
          seen.add(item.code);
          list.push({ code: item.code, titleAr: item.titleAr });
          if (list.length >= 5) break;
        }
      }
      return list;
    }

    const officialCodes = ['P1251', 'P1226', 'P1228', 'P1272', 'C0220'];
    return officialCodes
      .map((c) => DTC_DATABASE.find((d) => d.code === c))
      .filter((d): d is (typeof DTC_DATABASE)[number] => Boolean(d))
      .map((d) => ({ code: d.code, titleAr: d.titleAr }));
  }, []);

  const [stepIndex, setStepIndex] = useState(0);
  const [previewVehicleIdx, setPreviewVehicleIdx] = useState(0);
  const [autoAdvance, setAutoAdvance] = useState(true);

  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleBrandTap = () => {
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

  // Smooth interactive step vehicle cycle on Step 1
  useEffect(() => {
    if (stepIndex !== 0) return;
    const id = setInterval(() => {
      setPreviewVehicleIdx((prev) => (prev + 1) % GUIDE_VEHICLES.length);
    }, 2400);
    return () => clearInterval(id);
  }, [stepIndex]);

  // Optional gentle step progression unless user manually clicked a step
  useEffect(() => {
    if (!autoAdvance) return;
    const id = setInterval(() => {
      setStepIndex((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 6500);
    return () => clearInterval(id);
  }, [autoAdvance, steps.length]);

  const currentStep = steps[stepIndex];
  const activeVehicle = GUIDE_VEHICLES[previewVehicleIdx];

  const handleSelectStep = (idx: number) => {
    setAutoAdvance(false);
    setStepIndex(idx);
  };

  return (
    <div className="min-h-screen bg-[#0B0F14] text-slate-100 flex flex-col" dir="rtl">
      {/* Minimal Header */}
      <header className="border-b border-slate-800/90 bg-[#0B0F14]/95">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBrandTap}
            className="flex items-center gap-2.5 text-xl font-extrabold text-amber-400 whitespace-nowrap shrink-0 cursor-pointer select-none min-h-[44px]"
          >
            <Wrench className="w-5 h-5 text-amber-400 shrink-0" />
            <span>دكتور هايس</span>
          </button>

          <button
            type="button"
            onClick={onContinueToRegistration}
            className="inline-flex items-center gap-2 px-4 min-h-[44px] text-sm font-bold text-slate-200 hover:text-amber-300 border border-slate-700 hover:border-amber-500/50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>تخطي للتسجيل</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col justify-between gap-6">
        {/* Step Navigation Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" role="tablist" aria-label="خطوات دليل الاستخدام">
          {steps.map((step, idx) => {
            const active = idx === stepIndex;
            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectStep(idx)}
                className={`min-h-[46px] px-3 py-2.5 rounded-xl border text-right transition-all cursor-pointer flex items-center gap-2.5 ${
                  active
                    ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                    : 'bg-[#131A22] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <span
                  className={`font-mono-tech text-xs font-extrabold px-2 py-0.5 rounded-md shrink-0 ${
                    active ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {step.num}
                </span>
                <span className="text-xs sm:text-sm font-bold truncate">{step.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* 2-Column Balanced Onboarding Split */}
        <div
          key={currentStep.id}
          className="dh-animate-enter grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch flex-1"
        >
          {/* Animated Interactive Visual Stage (Right/Top in RTL -> Left visually on LTR, first on mobile) */}
          <div className="lg:col-span-6 bg-[#131A22] border border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between overflow-hidden relative min-h-[300px]">
            {stepIndex === 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <Car className="w-4 h-4" />
                    اختر نوع السيارة
                  </span>
                  <span className="font-mono-tech">6 سيارات مدعومة</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {GUIDE_VEHICLES.map((v, i) => {
                    const isSel = i === previewVehicleIdx;
                    return (
                      <button
                        key={v.name}
                        type="button"
                        onClick={() => {
                          setAutoAdvance(false);
                          setPreviewVehicleIdx(i);
                        }}
                        className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                          isSel
                            ? 'bg-amber-500 text-slate-950 border-amber-400 scale-[1.03]'
                            : 'bg-[#0B0F14] text-slate-300 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {v.name}
                      </button>
                    );
                  })}
                </div>

                <div
                  key={activeVehicle.name}
                  className="dh-animate-enter bg-[#0B0F14] border border-amber-500/35 rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-extrabold text-slate-100">{activeVehicle.name}</span>
                    <span className="font-mono-tech text-xs text-amber-300">{activeVehicle.year}</span>
                  </div>
                  <div className="text-sm font-bold text-amber-400 font-mono-tech">{activeVehicle.eng}</div>
                  <div className="text-xs text-slate-400">{activeVehicle.note}</div>
                </div>
              </div>
            )}

            {stepIndex === 1 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <Plug className="w-4 h-4" />
                    منفذ OBD-II تحت الطبلون
                  </span>
                  <span>المفتاح شغال · المحرك مطفي</span>
                </div>

                <div className="relative bg-[#0B0F14] border border-slate-800 rounded-xl p-4 space-y-2.5 overflow-hidden">
                  {/* Compositor-only diagnostic sweep beam */}
                  <div
                    aria-hidden="true"
                    className="dh-animate-sweep pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-amber-500/20 via-amber-400/10 to-transparent"
                  />

                  <div className="relative flex items-center justify-between p-2.5 rounded-lg bg-[#131A22] border border-slate-800">
                    <div>
                      <div className="font-mono-tech text-sm font-extrabold text-emerald-300">P0087</div>
                      <div className="text-xs text-slate-300">انخفاض ضغط مسطرة الديزل · كود مؤكد</div>
                    </div>
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  </div>

                  <div className="relative flex items-center justify-between p-2.5 rounded-lg bg-[#131A22] border border-slate-800">
                    <div>
                      <div className="font-mono-tech text-sm font-extrabold text-emerald-300">P1251</div>
                      <div className="text-xs text-slate-300">خلل محرك التيربو VNT · مؤكد رسمياً</div>
                    </div>
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-center text-xs">
                  <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-3">
                    <div className="font-extrabold text-slate-100 text-sm">ELM327</div>
                    <div className="text-slate-300 mt-0.5">قراءة حية وفحص الأعطال</div>
                  </div>
                  <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-3">
                    <div className="font-extrabold text-emerald-300 text-sm">ThinkDiag</div>
                    <div className="text-slate-300 mt-0.5">برمجة البخاخات والدبة</div>
                  </div>
                </div>
              </div>
            )}

            {stepIndex === 2 && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <Brain className="w-4 h-4" />
                    توثيق الأكواد من المصادر الرسمية
                  </span>
                  <span className="font-mono-tech tabular-nums text-emerald-300">
                    {auditStats.confirmed} مؤكد / {auditStats.total}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="bg-[#0B0F14] border border-emerald-500/35 rounded-xl p-3">
                    <div className="text-slate-400">أكواد مؤكدة الفحص</div>
                    <div className="font-mono-tech tabular-nums text-xl font-extrabold text-emerald-400 mt-0.5">
                      {auditStats.confirmed} كوداً
                    </div>
                  </div>
                  <div
                    className={`bg-[#0B0F14] rounded-xl p-3 border ${
                      auditStats.unconfirmed > 0 ? 'border-amber-500/40' : 'border-emerald-500/35'
                    }`}
                  >
                    <div className="text-slate-400">أكواد غير مؤكدة</div>
                    <div
                      className={`font-mono-tech tabular-nums text-xl font-extrabold mt-0.5 ${
                        auditStats.unconfirmed > 0 ? 'text-amber-300' : 'text-emerald-400'
                      }`}
                    >
                      {auditStats.unconfirmed} كود
                    </div>
                  </div>
                </div>

                <div
                  className={`bg-[#0B0F14] rounded-xl p-3.5 space-y-2 border ${
                    auditStats.unconfirmed > 0 ? 'border-amber-500/35' : 'border-emerald-500/35'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-bold ${
                        auditStats.unconfirmed > 0 ? 'text-amber-300' : 'text-emerald-300'
                      }`}
                    >
                      {auditStats.unconfirmed > 0
                        ? 'أمثلة الأكواد باللون الأصفر (تحتاج تأكيد):'
                        : 'أبرز الأكواد التخصصية المثبتة من المصادر الرسمية:'}
                    </span>
                    {auditStats.unconfirmed > 0 ? (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <ul className="space-y-1.5">
                    {highlightedDtcs.map((dtc) => (
                      <li
                        key={dtc.code}
                        className="flex items-center gap-2.5 text-xs text-slate-200 border-b border-slate-800/70 last:border-b-0 pb-1.5 last:pb-0"
                      >
                        <span
                          className={`font-mono-tech font-extrabold shrink-0 w-14 text-left ${
                            auditStats.unconfirmed > 0 ? 'text-amber-300' : 'text-emerald-300'
                          }`}
                          dir="ltr"
                        >
                          {dtc.code}
                        </span>
                        <span className="text-slate-300 truncate">{dtc.titleAr}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-[#0B0F14] border border-emerald-500/30 rounded-xl p-3 flex items-start gap-2.5 text-xs">
                  <Cpu className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-slate-300">
                    <span className="font-bold text-emerald-300">المعنى الصح في باصك: </span>
                    تحليل ذكي لأقرب 3 أسباب مع حفظ التصحيح اليدوي لموديل ومحرك سيارتك.
                  </div>
                </div>
              </div>
            )}

            {stepIndex === 3 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <FileText className="w-4 h-4" />
                    تقرير جاهز + فترة مجانية
                  </span>
                  <span>15 يوماً مجاناً</span>
                </div>

                <div className="dh-animate-float bg-[#0B0F14] border border-slate-700 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <div>
                      <div className="text-sm font-extrabold text-amber-400">تقرير فحص دكتور هايس</div>
                      <div className="text-xs text-slate-400">باص صنعاء 18452 · محرك 1KD-FTV</div>
                    </div>
                    <span className="text-xs font-bold text-emerald-400">تقرير جاهز</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>إرسال ملخص الأعطال وما تم إصلاحه لواتساب الزبون بضغطة واحدة</span>
                  </div>
                </div>

                <div className="bg-amber-500/10 border border-amber-500/35 rounded-xl p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <KeyRound className="w-5 h-5 text-amber-400 shrink-0" />
                    <div>
                      <div className="text-sm font-extrabold text-slate-100">ابدأ 15 يوماً مجاناً الآن</div>
                      <div className="text-xs text-slate-400">الاشتراك السنوي عبر واتساب 773143897</div>
                    </div>
                  </div>
                  <span className="font-mono-tech text-lg font-extrabold text-amber-400">15d</span>
                </div>
              </div>
            )}

            <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>دليل ورش اليمن</span>
              <span className="font-mono-tech">
                {stepIndex + 1} / {steps.length}
              </span>
            </div>
          </div>

          {/* Step Explanation & Tips */}
          <div className="lg:col-span-6 bg-[#131A22] border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="text-xs font-bold text-amber-400">
                الخطوة {currentStep.num} · {currentStep.shortLabel}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 leading-snug text-balance">
                {currentStep.title}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {currentStep.subtitle}
              </p>

              <ul className="space-y-3 pt-2">
                {currentStep.tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bottom Controls */}
            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => handleSelectStep(Math.max(0, stepIndex - 1))}
                  className="inline-flex items-center gap-1.5 px-4 min-h-[48px] bg-[#0B0F14] border border-slate-700 rounded-xl text-sm font-bold text-slate-200 hover:border-slate-500 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>السابق</span>
                </button>

                {stepIndex < steps.length - 1 && (
                  <button
                    type="button"
                    onClick={() => handleSelectStep(stepIndex + 1)}
                    className="inline-flex items-center gap-1.5 px-5 min-h-[48px] bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-sm font-extrabold text-slate-100 cursor-pointer"
                  >
                    <span>التالي</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onContinueToRegistration}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 min-h-[48px] bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm sm:text-base rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <Wrench className="w-4 h-4 shrink-0" />
                <span>ابدأ التسجيل الآن</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
