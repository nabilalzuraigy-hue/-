import React from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  Brain,
  Cpu,
  Flame,
  MessageCircle,
  Phone,
  ShoppingBag,
  Stethoscope,
  Syringe,
  Wrench,
  BookOpen,
} from 'lucide-react';
import { Bus, ConnectionStatusInfo, EngineType, Reminder, VehicleCategoryKey } from '../types/hiace';
import { VEHICLE_CATALOG, getVehicleMeta, resolveBusBrandAndModel } from '../data/vehicleCatalog';
import { buildReminderWhatsAppMessage, buildWhatsAppHref, getDaysUntilDue, isWithinYemenSendHours } from '../services/whatsappHelper';

export type ScreenId =
  | 'home'
  | 'diagnostics'
  | 'live'
  | 'injectors'
  | 'dpf'
  | 'buses'
  | 'ai'
  | 'buy'
  | 'parts'
  | 'settings';

interface Props {
  activeBus: Bus | null;
  selectedVehicleKey: VehicleCategoryKey;
  onSelectVehicleKey: (key: VehicleCategoryKey) => void;
  onChangePreviewEngine?: (engine: EngineType) => void;
  isPreviewVehicle?: boolean;
  vin: string;
  batteryVoltage: number;
  connectionStatus: ConnectionStatusInfo;
  reminders: Reminder[];
  workshopName: string;
  onNavigate: (screen: ScreenId) => void;
  onOpenAdapterModal: () => void;
}

export const HomeScreen: React.FC<Props> = ({
  activeBus,
  selectedVehicleKey,
  onSelectVehicleKey,
  onChangePreviewEngine,
  isPreviewVehicle,
  vin,
  batteryVoltage,
  connectionStatus,
  reminders,
  workshopName,
  onNavigate,
  onOpenAdapterModal,
}) => {
  const upcomingReminders = reminders.filter((r) => getDaysUntilDue(r.dueDate) <= 5);
  const dueTodayReminders = reminders.filter((r) => getDaysUntilDue(r.dueDate) <= 0);
  const canSendWhatsAppNow = isWithinYemenSendHours();

  const currentMeta = getVehicleMeta(selectedVehicleKey);
  const activeMeta = resolveBusBrandAndModel(activeBus);

  const cards: { id: ScreenId; title: string; subtitle: string; icon: React.ReactNode; accent: string }[] = [
    {
      id: 'diagnostics',
      title: 'فحص الأعطال',
      subtitle: `قراءة ومسح أكواد ${currentMeta.fullNameAr} وترجمتها حسب سنة الصنع والمحرك`,
      icon: <Stethoscope className="w-7 h-7 text-amber-400" />,
      accent: 'hover:border-amber-500/60',
    },
    {
      id: 'live',
      title: 'البيانات الحية',
      subtitle: '6 عدادات حية كل ثانية: الحرارة، RPM، السرعة، البطارية، الوقود، الدبة',
      icon: <Activity className="w-7 h-7 text-sky-400" />,
      accent: 'hover:border-sky-500/60',
    },
    {
      id: 'injectors',
      title: 'برمجة البخاخات',
      subtitle: 'إدخال كود التعويض 30 حرف لمحركات الديزل وتعليم البخاخات عبر ThinkDiag',
      icon: <Syringe className="w-7 h-7 text-emerald-400" />,
      accent: 'hover:border-emerald-500/60',
    },
    {
      id: 'dpf',
      title: 'تنظيف دبة الشكمان',
      subtitle: 'تنظيف فلتر الدخان DPF للموديلات المزودة بدبة شكمان ومراقبة الانسداد',
      icon: <Flame className="w-7 h-7 text-orange-400" />,
      accent: 'hover:border-orange-500/60',
    },
    {
      id: 'buses',
      title: 'التذكير والتقارير',
      subtitle: 'إدارة الباصات والسيارات، المواعيد التلقائية، تقرير أداء الإصلاحات وطباعة PDF',
      icon: <Bell className="w-7 h-7 text-amber-300" />,
      accent: 'hover:border-amber-400/60',
    },
    {
      id: 'ai',
      title: 'مساعد الذكاء',
      subtitle: 'تحليل الأعطال الصعبة والمتداخلة بـ 3 احتمالات مرتبة مع أول خطوة فحص',
      icon: <Brain className="w-7 h-7 text-indigo-400" />,
      accent: 'hover:border-indigo-500/60',
    },
    {
      id: 'buy',
      title: 'ايش أشتري؟',
      subtitle: 'دليل القطع المناسبة (ELM327 و ThinkDiag) بالأسعار وأماكنها في صنعاء',
      icon: <ShoppingBag className="w-7 h-7 text-teal-400" />,
      accent: 'hover:border-teal-500/60',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Brand Title & Subtitle */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-400">دكتور هايس</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            فحص هايس، هيلوكس، كورولا، لاندكروزر، كيا، هيونداي
          </p>
        </div>
      </section>

      {/* Vehicle & Adapter Overview Bar */}
      <section className="bg-[#131A22] border border-slate-800 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="text-xs text-slate-400">حالة القطعة والمركبة الحالية</div>
            <div className="flex flex-wrap items-center gap-3 text-base font-bold text-slate-100">
              <span>{connectionStatus.deviceName}</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="text-amber-400">{connectionStatus.capabilityLabelAr}</span>
            </div>
          </div>

          <button
            onClick={onOpenAdapterModal}
            className="min-h-[48px] px-5 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            إعدادات الاتصال والقطعة
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
          <div>
            <div className="text-xs text-slate-400">رقم الشاصي (VIN)</div>
            <div className="font-mono-tech text-sm md:text-base font-semibold text-slate-100 mt-1 truncate">
              {vin || activeBus?.vin || '—'}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">السيارة والموديل والمحرك</div>
            <div className="text-sm md:text-base font-bold text-slate-100 mt-1">
              {activeBus
                ? `${activeMeta.brandAr} ${activeMeta.modelAr} ${activeBus.modelYear} · ${activeBus.engine}`
                : `${currentMeta.fullNameAr}`}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">الوقود واللوحة</div>
            <div className="text-sm md:text-base font-bold text-slate-100 mt-1">
              {activeBus
                ? `${activeBus.fuelType === 'diesel' ? 'ديزل' : 'بترول'} · ${activeBus.plateNumber}`
                : '—'}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">فولت البطارية</div>
            <div
              className={`font-mono-tech text-lg font-bold mt-1 ${
                batteryVoltage > 0 && batteryVoltage < 12.5 ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {batteryVoltage > 0 ? `${batteryVoltage.toFixed(2)} V` : '—'}
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Reminders Alert */}
      {upcomingReminders.length > 0 && (
        <section className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-amber-200 font-bold text-base">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <span>عندك {upcomingReminders.length} مركبات قرب موعد فحصها</span>
          </div>
          <button
            onClick={() => onNavigate('buses')}
            className="px-4 py-2 bg-amber-500 text-slate-950 font-bold text-sm rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
          >
            عرض المواعيد
          </button>
        </section>
      )}

      {/* 6-Vehicle Selector Above Diagnostic Cards */}
      <section className="bg-[#131A22] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-100">اختر نوع السيارة</h2>
          <span className="text-xs text-slate-400">
            المحركات المتوفرة: {currentMeta.engines.map((e) => e.engine).join(' · ')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {VEHICLE_CATALOG.map((v) => {
            const isSelected = selectedVehicleKey === v.key;
            return (
              <button
                key={v.key}
                onClick={() => onSelectVehicleKey(v.key)}
                className={`min-h-[52px] px-3 py-2.5 rounded-xl border text-center transition-colors cursor-pointer flex flex-col items-center justify-center ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold'
                    : 'bg-[#0B0F14] text-slate-200 border-slate-800 hover:border-slate-600 font-bold'
                }`}
              >
                <span className="text-sm sm:text-base">{v.shortNameAr}</span>
                <span className={`text-[11px] mt-0.5 ${isSelected ? 'text-slate-900' : 'text-slate-400'}`}>
                  {v.phaseLabelAr}
                </span>
              </button>
            );
          })}
        </div>

        {isPreviewVehicle && onChangePreviewEngine && currentMeta.engines.length > 1 && activeBus && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80 text-xs">
            <span className="text-slate-400 font-semibold">محرك الفحص السريع لـ {currentMeta.shortNameAr}:</span>
            {currentMeta.engines.map((eng) => (
              <button
                key={eng.engine}
                onClick={() => onChangePreviewEngine(eng.engine)}
                className={`px-3 py-1.5 rounded-lg font-mono-tech font-bold border cursor-pointer transition-colors ${
                  activeBus.engine === eng.engine
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-[#0B0F14] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {eng.labelAr}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 7 Main Workshop Action Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => onNavigate(card.id)}
            className={`text-right bg-[#131A22] border border-slate-800 ${card.accent} rounded-xl p-5 transition-colors cursor-pointer flex flex-col justify-between min-h-[144px] hover:bg-[#17202A]`}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-extrabold text-slate-100">{card.title}</h2>
              <div className="p-2.5 bg-[#0B0F14] border border-slate-800 rounded-lg shrink-0">
                {card.icon}
              </div>
            </div>
            <p className="text-sm text-slate-400 mt-3 leading-relaxed">{card.subtitle}</p>
          </button>
        ))}

        {/* Quick link to Parts Education & Verification Audit */}
        <button
          onClick={() => onNavigate('parts')}
          className="text-right bg-[#131A22] border border-slate-800 hover:border-slate-600 rounded-xl p-5 transition-colors cursor-pointer flex flex-col justify-between min-h-[144px] hover:bg-[#17202A]"
        >
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-100">تعرف على قطع سيارتك</h2>
            <div className="p-2.5 bg-[#0B0F14] border border-slate-800 rounded-lg shrink-0">
              <BookOpen className="w-7 h-7 text-amber-400" />
            </div>
          </div>
          <p className="text-sm text-slate-400 mt-3 leading-relaxed">
            شرح وصور توضيحية لقطع {currentMeta.shortNameAr} ومكانها في المحرك لتوضيحها للزبون
          </p>
        </button>

        <button
          onClick={() => onNavigate('settings')}
          className="text-right bg-[#131A22] border border-slate-800 hover:border-slate-600 rounded-xl p-5 transition-colors cursor-pointer flex flex-col justify-between min-h-[144px] hover:bg-[#17202A]"
        >
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-100">إعدادات الورشة والتحقق</h2>
            <div className="p-2.5 bg-[#0B0F14] border border-slate-800 rounded-lg shrink-0">
              <Cpu className="w-7 h-7 text-slate-300" />
            </div>
          </div>
          <p className="text-sm text-slate-400 mt-3 leading-relaxed">
            اسم الورشة، حساب المهندس، وجدول التحقق من الأكواد والـ PID والصور لكل سيارة
          </p>
        </button>
      </section>

      {/* Today's Reminders Card */}
      <section className="bg-[#131A22] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-bold text-slate-100">تذكيرات اليوم</h3>
          </div>
          <span className="text-xs text-slate-400">
            إرسال رسائل الواتساب متاح من 8 صباحاً إلى 8 مساءً فقط
          </span>
        </div>

        {dueTodayReminders.length === 0 ? (
          <p className="text-sm text-slate-400">لا توجد مركبات مستحقة اليوم. كل المواعيد القادمة مرتبة في قسم التذكير والتقارير.</p>
        ) : (
          <div className="space-y-3">
            {dueTodayReminders.map((rem) => {
              const msg = buildReminderWhatsAppMessage(rem, workshopName);
              const waHref = buildWhatsAppHref(rem.customerPhone, msg);
              return (
                <div
                  key={rem.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4 bg-[#0B0F14] border border-slate-800 rounded-lg"
                >
                  <div>
                    <div className="font-bold text-slate-100">
                      {rem.customerName} · {rem.plateNumber}
                    </div>
                    <div className="text-sm text-amber-300 mt-0.5">{rem.titleAr}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${rem.customerPhone}`}
                      className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 text-slate-100 font-bold text-sm rounded-lg hover:bg-slate-700"
                    >
                      <Phone className="w-4 h-4 text-sky-400" />
                      اتصال
                    </a>
                    {canSendWhatsAppNow ? (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white font-bold text-sm rounded-lg hover:bg-emerald-500"
                      >
                        <MessageCircle className="w-4 h-4" />
                        واتساب
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg">
                        الواتساب يفتح 8 صباحاً - 8 مساءً
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
