import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  FileText,
  MessageCircle,
  Plus,
  Printer,
  RotateCcw,
  Search,
  TrendingUp,
} from 'lucide-react';
import {
  Bus,
  DpfLog,
  EngineType,
  InjectorLog,
  InspectionRecord,
  ManualCorrection,
  Reminder,
  ReminderType,
  RepairRecord,
  VehicleCategoryKey,
} from '../types/hiace';
import { VEHICLE_CATALOG, getVehicleMeta, resolveBusBrandAndModel } from '../data/vehicleCatalog';
import { PrintReportData, createDemoA4Report } from './PrintReportModal';
import {
  buildReminderWhatsAppMessage,
  buildWhatsAppHref,
  getDaysUntilDue,
  isWithinYemenSendHours,
} from '../services/whatsappHelper';

interface Props {
  buses: Bus[];
  activeBusId: string | null;
  inspections: InspectionRecord[];
  injectorLogs: InjectorLog[];
  dpfLogs: DpfLog[];
  manualCorrections: ManualCorrection[];
  reminders: Reminder[];
  repairs: RepairRecord[];
  workshopName: string;
  engineerName: string;
  onSelectBus: (busId: string) => void;
  onSaveBus: (bus: Omit<Bus, 'id' | 'ownerId' | 'recordedAt'>) => Promise<Bus>;
  onSaveReminder: (rem: Omit<Reminder, 'id' | 'ownerId' | 'recordedAt'>) => Promise<void>;
  onResetReminder: (rem: Reminder) => Promise<void>;
  onSaveRepair: (rep: Omit<RepairRecord, 'id' | 'ownerId' | 'recordedAt'>, existingId?: string) => Promise<void>;
  onOpenPrintReport: (report: PrintReportData) => void;
}

const PRESET_REMINDERS: { type: ReminderType; titleAr: string; intervalKm: number; intervalDays: number }[] = [
  { type: 'dpf', titleAr: 'تذكير فحص دبة الشكمان', intervalKm: 15000, intervalDays: 90 },
  { type: 'injectors', titleAr: 'تذكير فحص البخاخات', intervalKm: 20000, intervalDays: 120 },
  { type: 'oil', titleAr: 'تذكير تغيير زيت المحرك', intervalKm: 5000, intervalDays: 60 },
  { type: 'general', titleAr: 'تذكير فحص عام', intervalKm: 10000, intervalDays: 180 },
];

export const BusesAndReportsScreen: React.FC<Props> = ({
  buses,
  activeBusId,
  inspections,
  injectorLogs,
  dpfLogs,
  manualCorrections,
  reminders,
  repairs,
  workshopName,
  engineerName,
  onSelectBus,
  onSaveBus,
  onSaveReminder,
  onResetReminder,
  onSaveRepair,
  onOpenPrintReport,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddBus, setShowAddBus] = useState(false);
  const [busTab, setBusTab] = useState<'history' | 'reminders' | 'performance' | 'corrections'>('history');
  const [viewScope, setViewScope] = useState<'buses' | 'workshop_report'>('buses');

  // New bus/vehicle form state
  const [newVehicleKey, setNewVehicleKey] = useState<VehicleCategoryKey>('hiace');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [modelName, setModelName] = useState('تويوتا هايس');
  const [modelYear, setModelYear] = useState(2015);
  const [engine, setEngine] = useState<EngineType>('1KD-FTV');
  const [hasDpf, setHasDpf] = useState(false);
  const [currentMileage, setCurrentMileage] = useState(150000);

  // Custom reminder form
  const [customRemTitle, setCustomRemTitle] = useState('');
  const [customRemDays, setCustomRemDays] = useState(30);

  // Repair log form
  const [repCode, setRepCode] = useState('P0087');
  const [repPart, setRepPart] = useState('');
  const [repDesc, setRepDesc] = useState('');
  const [repCost, setRepCost] = useState(35000);

  const filteredBuses = buses.filter(
    (b) =>
      b.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.modelName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedBus = buses.find((b) => b.id === activeBusId) || filteredBuses[0] || null;
  const selectedBusMeta = selectedBus ? resolveBusBrandAndModel(selectedBus) : null;
  const newVehicleMeta = getVehicleMeta(newVehicleKey);
  const currentEngineMeta =
    newVehicleMeta.engines.find((e) => e.engine === engine) || newVehicleMeta.engines[0];
  const canSendWhatsApp = isWithinYemenSendHours();

  const handleVehicleTypeChange = (key: VehicleCategoryKey) => {
    setNewVehicleKey(key);
    const meta = getVehicleMeta(key);
    const firstEngine = meta.engines[0];
    setModelName(meta.fullNameAr);
    setModelYear(meta.defaultYear);
    setEngine(firstEngine.engine);
    setHasDpf(firstEngine.defaultHasDpf);
  };

  const handleEngineChange = (eng: EngineType) => {
    setEngine(eng);
    const found = newVehicleMeta.engines.find((e) => e.engine === eng);
    if (found) {
      setHasDpf(found.defaultHasDpf);
    }
  };

  const handleCreateBus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerName.trim() || !plateNumber.trim()) return;
    const fuelType = currentEngineMeta.fuelType;
    const created = await onSaveBus({
      brand: newVehicleMeta.brand,
      model: newVehicleMeta.model,
      vehicleKey: newVehicleMeta.key,
      ownerName: ownerName.trim(),
      phone: phone.trim() || '770000000',
      plateNumber: plateNumber.trim(),
      modelName: modelName.trim() || newVehicleMeta.fullNameAr,
      modelYear: Number(modelYear),
      engine,
      fuelType,
      hasDpf: fuelType === 'diesel' ? hasDpf : false,
      currentMileage: Number(currentMileage) || 0,
    });
    onSelectBus(created.id);
    setShowAddBus(false);
    setOwnerName('');
    setPhone('');
    setPlateNumber('');
  };

  const handleAddPresetReminder = async (preset: (typeof PRESET_REMINDERS)[number]) => {
    if (!selectedBus) return;
    const now = new Date();
    const due = new Date(now.getTime() + preset.intervalDays * 86400000).toISOString();
    await onSaveReminder({
      busId: selectedBus.id,
      plateNumber: selectedBus.plateNumber,
      customerName: selectedBus.ownerName,
      customerPhone: selectedBus.phone,
      type: preset.type,
      titleAr: preset.titleAr,
      intervalKm: preset.intervalKm,
      intervalDays: preset.intervalDays,
      dueDate: due,
      lastResetAt: now.toISOString(),
      completedCount: 0,
    });
  };

  const handleAddCustomReminder = async () => {
    if (!selectedBus || !customRemTitle.trim()) return;
    const now = new Date();
    const days = Math.max(1, Number(customRemDays) || 30);
    const due = new Date(now.getTime() + days * 86400000).toISOString();
    await onSaveReminder({
      busId: selectedBus.id,
      plateNumber: selectedBus.plateNumber,
      customerName: selectedBus.ownerName,
      customerPhone: selectedBus.phone,
      type: 'custom',
      titleAr: customRemTitle.trim(),
      intervalKm: 0,
      intervalDays: days,
      dueDate: due,
      lastResetAt: now.toISOString(),
      completedCount: 0,
    });
    setCustomRemTitle('');
  };

  const handleAddRepair = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBus || !repPart.trim() || !repDesc.trim()) return;
    const cost = Math.max(0, Number(repCost) || 0);
    // Workshop saves 40% compared to agency price -> cost = 60% of agency -> agency = cost / 0.6
    const agencyEstimate = Math.round(cost / 0.6);
    const savings = agencyEstimate - cost;
    await onSaveRepair({
      busId: selectedBus.id,
      plateNumber: selectedBus.plateNumber,
      dtcCode: repCode.trim().toUpperCase() || 'عام',
      partNameAr: repPart.trim(),
      repairDescAr: repDesc.trim(),
      costYemeni: cost,
      agencyEstimateYemeni: agencyEstimate,
      savingsYemeni: savings,
      returnedFault: false,
      verifiedManually: true,
      aiUsed: false,
    });
    setRepPart('');
    setRepDesc('');
  };

  // Workshop Monthly Metrics
  const now = new Date();
  const thisMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthlyInspections = inspections.filter((i) => i.recordedAt.startsWith(thisMonthPrefix));
  const monthlyInjectors = injectorLogs.filter((l) => l.recordedAt.startsWith(thisMonthPrefix) && l.status === 'OK');
  const monthlyDpf = dpfLogs.filter((d) => d.recordedAt.startsWith(thisMonthPrefix) && d.status === 'OK');
  const workshopReturned = repairs.filter((r) => r.returnedFault).length;
  const workshopSuccessRate =
    repairs.length > 0 ? Math.round(((repairs.length - workshopReturned) / repairs.length) * 100) : 100;

  // Bus Metrics
  const busInspections = selectedBus ? inspections.filter((i) => i.busId === selectedBus.id) : [];
  const busInjectors = selectedBus ? injectorLogs.filter((l) => l.busId === selectedBus.id) : [];
  const busReminders = selectedBus ? reminders.filter((r) => r.busId === selectedBus.id) : [];
  const busRepairs = selectedBus ? repairs.filter((r) => r.busId === selectedBus.id) : [];
  const busReturned = busRepairs.filter((r) => r.returnedFault).length;
  const busSuccessRate =
    busRepairs.length > 0 ? Math.round(((busRepairs.length - busReturned) / busRepairs.length) * 100) : 100;
  const busTotalCost = busRepairs.reduce((s, r) => s + r.costYemeni, 0);
  const busTotalSavings = busRepairs.reduce((s, r) => s + r.savingsYemeni, 0);

  return (
    <div className="space-y-6">
      {/* Top Switcher: Buses vs Workshop Performance Report */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-[#131A22] border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setViewScope('buses')}
            className={`px-5 py-2.5 rounded-lg font-bold text-sm cursor-pointer transition-colors ${
              viewScope === 'buses' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            إدارة الباصات والتذكير
          </button>
          <button
            onClick={() => setViewScope('workshop_report')}
            className={`px-5 py-2.5 rounded-lg font-bold text-sm cursor-pointer transition-colors ${
              viewScope === 'workshop_report' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            تقرير أداء الورشة
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenPrintReport(createDemoA4Report(workshopName, engineerName))}
            className="flex items-center gap-2 min-h-[48px] px-4 py-2.5 bg-[#131A22] border border-amber-500/50 text-amber-300 font-bold text-sm rounded-lg hover:bg-amber-500/10 cursor-pointer"
          >
            <FileText className="w-4 h-4 shrink-0" />
            معاينة تقرير جاهز للطباعة A4
          </button>

          <button
            onClick={() => setShowAddBus(!showAddBus)}
            className="flex items-center gap-2 min-h-[48px] px-5 py-2.5 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-500 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            إضافة باص جديد
          </button>
        </div>
      </div>

      {/* Add Bus Modal/Form */}
      {showAddBus && (
        <form onSubmit={handleCreateBus} className="bg-[#131A22] border border-emerald-500/40 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-100">تسجيل مركبة جديدة في الورشة (باص أو سيارة)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">نوع السيارة</label>
              <select
                value={newVehicleKey}
                onChange={(e) => handleVehicleTypeChange(e.target.value as VehicleCategoryKey)}
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm font-bold text-amber-300"
              >
                {VEHICLE_CATALOG.map((v) => (
                  <option key={v.key} value={v.key}>
                    {v.fullNameAr} ({v.shortNameAr})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">نوع المحرك (حسب السيارة المختارة)</label>
              <select
                value={engine}
                onChange={(e) => handleEngineChange(e.target.value as EngineType)}
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100"
              >
                {newVehicleMeta.engines.map((eng) => (
                  <option key={eng.engine} value={eng.engine}>
                    {eng.labelAr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">اسم صاحب الباص / السيارة</label>
              <input
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="الاسم الكامل"
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">رقم التلفون (يمني)</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="77xxxxxxx"
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm font-mono-tech text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">رقم اللوحة</label>
              <input
                required
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                placeholder="مثال: صنعاء 45120"
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">موديل الباص / السيارة</label>
              <input
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">سنة الصنع</label>
              <input
                type="number"
                min={1995}
                max={2030}
                value={modelYear}
                onChange={(e) => setModelYear(Number(e.target.value))}
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm font-mono-tech text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">العداد الحالي (كم)</label>
              <input
                type="number"
                value={currentMileage}
                onChange={(e) => setCurrentMileage(Number(e.target.value))}
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm font-mono-tech text-slate-100"
              />
            </div>
            {currentEngineMeta.fuelType === 'diesel' && (
              <div className="flex items-center gap-2 pt-5">
                <input
                  id="has-dpf-chk"
                  type="checkbox"
                  checked={hasDpf}
                  onChange={(e) => setHasDpf(e.target.checked)}
                  className="w-4 h-4 accent-amber-500"
                />
                <label htmlFor="has-dpf-chk" className="text-sm text-slate-200">
                  يحتوي على دبة شكمان (DPF)
                </label>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              className="px-6 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 cursor-pointer"
            >
              حفظ الباص
            </button>
            <button
              type="button"
              onClick={() => setShowAddBus(false)}
              className="px-5 py-2.5 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {viewScope === 'workshop_report' ? (
        <section className="bg-[#131A22] border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-100">تقرير أداء الورشة الشهري</h2>
              <p className="text-sm text-slate-400">{workshopName}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenPrintReport(createDemoA4Report(workshopName, engineerName))}
                className="flex items-center gap-2 min-h-[44px] px-4 py-2.5 bg-[#0B0F14] border border-slate-700 text-slate-200 font-bold text-sm rounded-lg hover:border-amber-500/60 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-amber-400" />
                معاينة تقرير A4
              </button>
              <button
                onClick={() =>
                  onOpenPrintReport({
                    kind: 'performance',
                    workshopName,
                    engineerName,
                    dateIso: new Date().toISOString(),
                    totalInspections: monthlyInspections.length,
                    repairs,
                    returnedCount: workshopReturned,
                    successRatePercent: workshopSuccessRate,
                    totalCostYemeni: repairs.reduce((s, r) => s + r.costYemeni, 0),
                    monthlyInjectors: monthlyInjectors.length,
                    monthlyDpfCleaned: monthlyDpf.length,
                  })
                }
                className="flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                طباعة تقرير أداء PDF
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#0B0F14] border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400">باصات مفحوصة هذا الشهر</div>
              <div className="font-mono-tech text-3xl font-extrabold text-slate-100 mt-1">
                {monthlyInspections.length}
              </div>
            </div>
            <div className="bg-[#0B0F14] border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400">بخاخات برمجناها هذا الشهر</div>
              <div className="font-mono-tech text-3xl font-extrabold text-emerald-400 mt-1">
                {monthlyInjectors.length}
              </div>
            </div>
            <div className="bg-[#0B0F14] border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400">دبات شكمان نظفناها</div>
              <div className="font-mono-tech text-3xl font-extrabold text-orange-400 mt-1">
                {monthlyDpf.length}
              </div>
            </div>
            <div className="bg-[#0B0F14] border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400">نسبة نجاح إصلاحاتنا</div>
              <div className="font-mono-tech text-3xl font-extrabold text-amber-400 mt-1">
                {workshopSuccessRate}%
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Search & Bus List */}
          <div className="lg:col-span-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="بحث برقم اللوحة أو اسم صاحب الباص..."
                className="w-full bg-[#131A22] border border-slate-800 rounded-xl pr-10 pl-4 py-3 text-sm text-slate-100"
              />
            </div>

            <div className="space-y-2 max-h-[540px] overflow-y-auto">
              {filteredBuses.map((b) => {
                const isSelected = selectedBus?.id === b.id;
                const bMeta = resolveBusBrandAndModel(b);
                return (
                  <button
                    key={b.id}
                    onClick={() => onSelectBus(b.id)}
                    className={`w-full text-right p-4 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/10 border-amber-500 text-slate-100'
                        : 'bg-[#131A22] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-base">{b.plateNumber}</span>
                      <span className="font-mono-tech text-xs text-amber-400">{b.engine}</span>
                    </div>
                    <div className="text-sm text-slate-300 mt-1">{b.ownerName}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {bMeta.brandAr} {bMeta.modelAr} {b.modelYear} · {b.fuelType === 'diesel' ? 'ديزل' : 'بترول'} · {b.phone}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Bus Detail Panel */}
          <div className="lg:col-span-8">
            {!selectedBus ? (
              <div className="bg-[#131A22] border border-slate-800 rounded-xl p-8 text-center text-slate-400">
                اختر مركبة من القائمة أو أضف مركبة جديدة لعرض ملفها وتقاريرها.
              </div>
            ) : (
              <div className="bg-[#131A22] border border-slate-800 rounded-xl p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-100">
                      {selectedBus.plateNumber} — {selectedBus.ownerName}
                    </h2>
                    <p className="text-sm text-slate-400 mt-0.5">
                      {selectedBusMeta?.brandAr} {selectedBusMeta?.modelAr} · {selectedBus.modelName} ({selectedBus.modelYear}) · {selectedBus.engine} · تلفون: {selectedBus.phone}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'history', label: 'الفحوصات والبخاخات' },
                      { id: 'reminders', label: 'إعدادات التذكير' },
                      { id: 'performance', label: 'تقرير أداء الإصلاحات' },
                      { id: 'corrections', label: 'سجل التصحيحات اليدوية' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setBusTab(t.id as any)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                          busTab === t.id
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-[#0B0F14] text-slate-300 border border-slate-800 hover:text-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {busTab === 'history' && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-bold text-slate-200 mb-2">سجل الفحوصات ({busInspections.length})</h3>
                      {busInspections.length === 0 ? (
                        <p className="text-sm text-slate-400">لا توجد فحوصات مسجلة لهذا الباص.</p>
                      ) : (
                        <div className="space-y-2">
                          {busInspections.map((ins) => (
                            <div key={ins.id} className="p-3 bg-[#0B0F14] border border-slate-800 rounded-lg text-sm space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="font-mono-tech text-xs text-slate-400">
                                  {new Date(ins.recordedAt).toLocaleString('ar-YE')}
                                </span>
                                <span className="font-mono-tech text-amber-400 font-bold">
                                  {ins.dtcs.length > 0 ? ins.dtcs.join(' · ') : 'سليم بدون أكواد'}
                                </span>
                              </div>
                              {ins.notes && <p className="text-slate-300">{ins.notes}</p>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-200 mb-2">متى غير وبرمج بخاخ وكم كان رقمه ({busInjectors.length})</h3>
                      {busInjectors.length === 0 ? (
                        <p className="text-sm text-slate-400">لم تتم برمجة بخاخات لهذا الباص بعد.</p>
                      ) : (
                        <div className="space-y-2">
                          {busInjectors.map((inj) => (
                            <div key={inj.id} className="p-3 bg-[#0B0F14] border border-slate-800 rounded-lg text-sm flex flex-wrap justify-between gap-2">
                              <span className="font-bold">بخاخ رقم {inj.cylinder}</span>
                              <span className="font-mono-tech text-xs text-slate-300">{inj.newCode}</span>
                              <span className="text-xs text-slate-400">
                                {new Date(inj.recordedAt).toLocaleDateString('ar-YE')} · {inj.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {busTab === 'reminders' && (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <div className="text-sm font-bold text-slate-200">إضافة تذكير جاهز لهذا الباص:</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {PRESET_REMINDERS.map((p) => (
                          <button
                            key={p.type}
                            onClick={() => handleAddPresetReminder(p)}
                            className="text-right p-3 bg-[#0B0F14] border border-slate-800 hover:border-amber-500/50 rounded-lg cursor-pointer"
                          >
                            <div className="font-bold text-sm text-slate-100">{p.titleAr}</div>
                            <div className="text-xs text-slate-400 mt-0.5">
                              كل {p.intervalKm.toLocaleString()} كم أو {p.intervalDays} يوم
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-4 space-y-2">
                      <div className="text-sm font-bold text-slate-200">أو أضف تذكير مخصص:</div>
                      <div className="flex flex-wrap gap-2">
                        <input
                          value={customRemTitle}
                          onChange={(e) => setCustomRemTitle(e.target.value)}
                          placeholder="اسم التذكير (مثال: تشييك سيور)"
                          className="flex-1 bg-[#131A22] border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
                        />
                        <input
                          type="number"
                          value={customRemDays}
                          onChange={(e) => setCustomRemDays(Number(e.target.value))}
                          className="w-24 bg-[#131A22] border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono-tech text-slate-100"
                        />
                        <span className="self-center text-xs text-slate-400">يوم</span>
                        <button
                          onClick={handleAddCustomReminder}
                          className="px-4 py-2 bg-amber-500 text-slate-950 font-bold text-sm rounded-lg hover:bg-amber-400 cursor-pointer"
                        >
                          حفظ التذكير
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
                        <Bell className="w-4 h-4 text-amber-400" />
                        <span>التذكيرات المفعلة ({busReminders.length})</span>
                      </div>
                      {busReminders.map((rem) => {
                        const daysLeft = getDaysUntilDue(rem.dueDate);
                        const shouldAutoPrompt = daysLeft <= 5;
                        const msg = buildReminderWhatsAppMessage(rem, workshopName);
                        const waHref = buildWhatsAppHref(rem.customerPhone, msg);
                        return (
                          <div key={rem.id} className="p-4 bg-[#0B0F14] border border-slate-800 rounded-lg space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-bold text-slate-100">{rem.titleAr}</span>
                              <span className={`text-xs font-bold ${daysLeft <= 1 ? 'text-rose-400' : 'text-amber-300'}`}>
                                {daysLeft <= 0 ? 'مستحق اليوم' : `باقي ${daysLeft} يوم`}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <button
                                onClick={() => onResetReminder(rem)}
                                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 text-white font-bold text-xs rounded-lg hover:bg-emerald-500 cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                تم الفحص (تصفير التذكير)
                              </button>
                              {canSendWhatsApp ? (
                                <a
                                  href={waHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`flex items-center gap-1.5 px-3.5 py-2 font-bold text-xs rounded-lg ${
                                    shouldAutoPrompt
                                      ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                                      : 'bg-slate-800 text-slate-300'
                                  }`}
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  واتساب التذكير
                                </a>
                              ) : (
                                <span className="text-xs text-slate-500">الواتساب متاح 8 ص - 8 م فقط</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {busTab === 'performance' && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-emerald-400" />
                        <span className="font-bold text-slate-100">تقرير أداء الإصلاحات للباص</span>
                      </div>
                      <button
                        onClick={() =>
                          onOpenPrintReport({
                            kind: 'performance',
                            workshopName,
                            engineerName,
                            bus: selectedBus,
                            dateIso: new Date().toISOString(),
                            totalInspections: busInspections.length,
                            repairs: busRepairs,
                            returnedCount: busReturned,
                            successRatePercent: busSuccessRate,
                            totalCostYemeni: busTotalCost,
                            totalSavingsYemeni: busTotalSavings,
                          })
                        }
                        className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-bold text-sm rounded-lg hover:bg-amber-400 cursor-pointer"
                      >
                        <Printer className="w-4 h-4" />
                        طباعة PDF وإرسال واتساب
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-3">
                        <div className="text-xs text-slate-400">عدد الفحوصات</div>
                        <div className="font-mono-tech text-xl font-bold mt-1">{busInspections.length}</div>
                      </div>
                      <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-3">
                        <div className="text-xs text-slate-400">أعطال رجعت</div>
                        <div className="font-mono-tech text-xl font-bold mt-1">
                          {busReturned} من {busRepairs.length}
                        </div>
                      </div>
                      <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-3">
                        <div className="text-xs text-slate-400">نسبة النجاح</div>
                        <div className="font-mono-tech text-xl font-bold text-emerald-400 mt-1">{busSuccessRate}%</div>
                      </div>
                      <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-3">
                        <div className="text-xs text-slate-400">إجمالي الإصلاحات</div>
                        <div className="font-mono-tech text-xl font-bold text-amber-400 mt-1">
                          {busRepairs.length}
                        </div>
                      </div>
                    </div>

                    <form onSubmit={handleAddRepair} className="bg-[#0B0F14] border border-slate-800 rounded-lg p-4 space-y-3">
                      <div className="text-sm font-bold text-slate-200">تسجيل إصلاح جديد للباص:</div>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <input
                          value={repCode}
                          onChange={(e) => setRepCode(e.target.value)}
                          placeholder="الكود (مثال P0087)"
                          className="bg-[#131A22] border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono-tech text-slate-100"
                        />
                        <input
                          required
                          value={repPart}
                          onChange={(e) => setRepPart(e.target.value)}
                          placeholder="القطعة"
                          className="bg-[#131A22] border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
                        />
                        <input
                          required
                          value={repDesc}
                          onChange={(e) => setRepDesc(e.target.value)}
                          placeholder="ما تم إصلاحه"
                          className="bg-[#131A22] border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
                        />
                        <input
                          type="number"
                          value={repCost}
                          onChange={(e) => setRepCost(Number(e.target.value))}
                          placeholder="التكلفة بالريال"
                          className="bg-[#131A22] border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono-tech text-slate-100"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-lg hover:bg-emerald-500 cursor-pointer"
                      >
                        إضافة للسجل
                      </button>
                    </form>

                    <div className="space-y-2">
                      {busRepairs.map((r) => (
                        <div key={r.id} className="p-3 bg-[#0B0F14] border border-slate-800 rounded-lg flex flex-wrap items-center justify-between gap-2 text-sm">
                          <div>
                            <div className="font-bold text-slate-100">
                              <span className="font-mono-tech text-amber-400">{r.dtcCode}</span> · {r.partNameAr}
                            </div>
                            <div className="text-xs text-slate-400">
                              {new Date(r.recordedAt).toLocaleDateString('ar-YE')} · {r.repairDescAr} · التكلفة: {r.costYemeni.toLocaleString()} ريال
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              onSaveRepair(
                                {
                                  busId: r.busId,
                                  plateNumber: r.plateNumber,
                                  dtcCode: r.dtcCode,
                                  partNameAr: r.partNameAr,
                                  repairDescAr: r.repairDescAr,
                                  costYemeni: r.costYemeni,
                                  agencyEstimateYemeni: r.agencyEstimateYemeni,
                                  savingsYemeni: r.savingsYemeni,
                                  returnedFault: !r.returnedFault,
                                  verifiedManually: r.verifiedManually,
                                  aiUsed: r.aiUsed,
                                },
                                r.id
                              )
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              r.returnedFault
                                ? 'bg-rose-600/20 text-rose-300 border border-rose-500/40'
                                : 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                            }`}
                          >
                            {r.returnedFault ? 'رجع العطل' : 'ناجح لم يرجع'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {busTab === 'corrections' && (
                  <div className="space-y-3">
                    <h3 className="font-bold text-slate-200">
                      سجل التصحيحات اليدوية لـ {selectedBusMeta?.brandAr} {selectedBusMeta?.modelAr} {selectedBus.modelYear} ({selectedBus.engine})
                    </h3>
                    {manualCorrections.filter(
                      (m) =>
                        (m.brand || 'Toyota') === selectedBusMeta?.brand &&
                        (m.model || 'Hiace') === selectedBusMeta?.model &&
                        m.engine === selectedBus.engine
                    ).length === 0 ? (
                      <p className="text-sm text-slate-400">
                        لم تكتب تصحيحات يدوية لهذه السيارة وهذا المحرك بعد. عند فحص أي كود يمكنك كتابة المعنى الصح وحفظه لموديلك.
                      </p>
                    ) : (
                      manualCorrections
                        .filter(
                          (m) =>
                            (m.brand || 'Toyota') === selectedBusMeta?.brand &&
                            (m.model || 'Hiace') === selectedBusMeta?.model &&
                            m.engine === selectedBus.engine
                        )
                        .map((m) => (
                          <div key={m.id} className="p-3 bg-[#0B0F14] border border-slate-800 rounded-lg space-y-1 text-sm">
                            <div className="flex items-center justify-between">
                              <span className="font-mono-tech font-bold text-amber-400">{m.code}</span>
                              <span className="text-xs text-slate-400">
                                {m.engineerName} · {new Date(m.recordedAt).toLocaleDateString('ar-YE')}
                              </span>
                            </div>
                            <p className="text-slate-100 font-semibold">{m.manualMeaningAr}</p>
                            <div className="flex items-center gap-1 text-xs text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>
                                محفوظ لـ {m.brand || 'Toyota'} {m.model || 'Hiace'} · موديل {m.modelYearRange} · {m.engine}
                              </span>
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
