import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Play, ShieldAlert, Syringe } from 'lucide-react';
import { Bus, ConnectionStatusInfo, InjectorLog } from '../types/hiace';
import { resolveBusBrandAndModel } from '../data/vehicleCatalog';
import { IObdAdapter, isValidInjectorCode30 } from '../services/obdAdapter';

interface Props {
  bus: Bus | null;
  adapter: IObdAdapter;
  connectionStatus: ConnectionStatusInfo;
  logs: InjectorLog[];
  onSaveLog: (log: Omit<InjectorLog, 'id' | 'ownerId' | 'recordedAt'>) => Promise<void>;
  onSelectBusScreen: () => void;
}

export const InjectorProgrammingScreen: React.FC<Props> = ({
  bus,
  adapter,
  connectionStatus,
  logs,
  onSaveLog,
  onSelectBusScreen,
}) => {
  const [cylinder, setCylinder] = useState<1 | 2 | 3 | 4>(1);
  const [oldCode, setOldCode] = useState('');
  const [newCode, setNewCode] = useState('');
  const [batteryV, setBatteryV] = useState<number>(0);
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<string[]>([]);
  const [resultMsg, setResultMsg] = useState('');
  const [resultOk, setResultOk] = useState<boolean | null>(null);
  const [pilotSecondsLeft, setPilotSecondsLeft] = useState<number>(0);

  useEffect(() => {
    let active = true;
    adapter
      .getBatteryVoltage()
      .then((v) => active && setBatteryV(v))
      .catch(() => active && setBatteryV(0));
    return () => {
      active = false;
    };
  }, [adapter]);

  useEffect(() => {
    if (pilotSecondsLeft <= 0) return;
    const t = setInterval(() => {
      setPilotSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [pilotSecondsLeft]);

  if (!bus) {
    return (
      <div className="bg-[#131A22] border border-slate-800 rounded-xl p-8 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-100">اختر باص ديزل أولاً</h2>
        <button
          onClick={onSelectBusScreen}
          className="px-6 py-3 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 cursor-pointer"
        >
          اختيار باص
        </button>
      </div>
    );
  }

  const busMeta = resolveBusBrandAndModel(bus);
  const isElmReadOnly = connectionStatus.mode === 'elm327' || !adapter.canProgram;
  const cleanCode = newCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 30);
  const codeValid = isValidInjectorCode30(cleanCode);
  const busLogs = logs.filter((l) => l.busId === bus.id);

  const handleProgram = async () => {
    setRunning(true);
    setSteps([]);
    setResultMsg('');
    setResultOk(null);

    const res = await adapter.programInjector(cylinder, cleanCode);
    setSteps(res.steps || []);
    setResultMsg(res.messageAr);
    setResultOk(res.ok);

    await onSaveLog({
      busId: bus.id,
      plateNumber: bus.plateNumber,
      cylinder,
      oldCode: oldCode.trim().toUpperCase() || undefined,
      newCode: cleanCode.padEnd(30, '0').slice(0, 30),
      status: res.ok ? 'OK' : 'FAIL',
      errorCode: res.errorCode,
    });

    setRunning(false);
  };

  const handlePilotLearning = async () => {
    const res = await adapter.startPilotLearning();
    setResultMsg(res.messageAr);
    setResultOk(res.ok);
    if (res.ok) {
      setPilotSecondsLeft(300); // 5 minutes
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-100">برمجة بخاخات الديزل</h1>
        <p className="text-sm text-slate-400 mt-1">
          {busMeta.brandAr} {busMeta.modelAr} ({bus.modelYear}) · اللوحة: {bus.plateNumber} · محرك {bus.engine} · فولت البطارية الحالي:{' '}
          <span className={`font-mono-tech font-bold ${batteryV < 12.5 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {batteryV.toFixed(2)} V
          </span>
        </p>
      </div>

      {bus.fuelType !== 'diesel' ? (
        <div className="p-5 bg-amber-500/10 border border-amber-500/40 rounded-xl text-amber-200 font-bold">
          هذه المركبة ({busMeta.brandAr} {busMeta.modelAr} - {bus.engine}) تعمل بالبترول. برمجة كود تعويض البخاخ خاصة بمحركات الديزل فقط.
        </div>
      ) : (
        <>
          {isElmReadOnly && (
            <div className="p-5 bg-rose-600/15 border border-rose-500/50 rounded-xl flex items-center gap-3 text-rose-200 font-bold">
              <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0" />
              <span>هذه القطعة تقرأ فقط، لبرمجة البخاخ ركب قطعة ThinkDiag.</span>
            </div>
          )}

          {batteryV > 0 && batteryV < 12.5 && (
            <div className="p-4 bg-rose-600/20 border border-rose-500 rounded-xl flex items-center gap-3 text-rose-200 font-bold">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>خطأ BATTERY_LOW: البطارية ضعيفة اشحنها أولاً (يلزم 12.5 فولت على الأقل قبل البرمجة).</span>
            </div>
          )}

          <div className="bg-[#131A22] border border-slate-800 rounded-xl p-6 space-y-5">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-200">اختر رقم البخاخ (1 - 4)</label>
              <div className="grid grid-cols-4 gap-3">
                {([1, 2, 3, 4] as const).map((num) => (
                  <button
                    key={num}
                    onClick={() => setCylinder(num)}
                    className={`min-h-[52px] rounded-lg font-mono-tech text-lg font-extrabold border cursor-pointer transition-colors ${
                      cylinder === num
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-[#0B0F14] text-slate-200 border-slate-700 hover:bg-slate-800'
                    }`}
                  >
                    بخاخ {num}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-300">الكود القديم (اختياري للحفظ في السجل)</label>
              <input
                type="text"
                maxLength={30}
                value={oldCode}
                onChange={(e) => setOldCode(e.target.value.toUpperCase())}
                placeholder="مثال: كود البخاخ القديم إن وجد"
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-lg px-4 py-3 font-mono-tech text-sm text-slate-100"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-100">كود تعويض البخاخ الجديد (30 حرف ورقم)</label>
                <span className={`font-mono-tech text-sm font-bold ${codeValid ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {cleanCode.length} / 30
                </span>
              </div>
              <p className="text-xs text-slate-400">
                كود تعويض البخاخ Injector Compensation Code لهايس 1KD-FTV و 2KD-FTV هو 30 حرف ورقم، مكتوب على رأس البخاخ، انقل الكود كاملاً 30 حرف، لا تختصر.
              </p>
              <input
                type="text"
                maxLength={30}
                value={cleanCode}
                onChange={(e) => setNewCode(e.target.value)}
                dir="ltr"
                placeholder="أدخل 30 حرف ورقم بالضبط..."
                className="w-full bg-[#0B0F14] border border-slate-700 rounded-lg px-4 py-3.5 font-mono-tech text-base tracking-wider text-slate-100"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={handleProgram}
                disabled={isElmReadOnly || running || !codeValid || (batteryV > 0 && batteryV < 12.5)}
                className="flex items-center justify-center gap-2 min-h-[54px] px-7 py-3 bg-amber-500 text-slate-950 font-extrabold rounded-lg hover:bg-amber-400 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Syringe className="w-5 h-5" />
                {running ? 'جاري البرمجة...' : `برمجة البخاخ رقم ${cylinder}`}
              </button>

              <button
                onClick={handlePilotLearning}
                disabled={isElmReadOnly || running}
                className="flex items-center justify-center gap-2 min-h-[54px] px-6 py-3 bg-slate-800 border border-slate-700 text-slate-100 font-bold rounded-lg hover:bg-slate-700 cursor-pointer disabled:opacity-40"
              >
                <Play className="w-5 h-5 text-emerald-400" />
                {pilotSecondsLeft > 0
                  ? `تعليم البخاخات شغال (${Math.floor(pilotSecondsLeft / 60)}:${String(pilotSecondsLeft % 60).padStart(2, '0')})`
                  : 'تعليم البخاخات Pilot Learning (5 دقائق)'}
              </button>
            </div>

            {steps.length > 0 && (
              <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-4 space-y-1.5 text-sm">
                {steps.map((s, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            )}

            {resultMsg && (
              <div
                className={`p-4 rounded-lg border font-bold text-sm ${
                  resultOk
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                }`}
              >
                {resultMsg}
              </div>
            )}
          </div>
        </>
      )}

      {/* Programming History Table */}
      <section className="bg-[#131A22] border border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="text-lg font-bold text-slate-100">سجل برمجة البخاخات لهذا الباص</h3>
        {busLogs.length === 0 ? (
          <p className="text-sm text-slate-400">لم تسجل عمليات برمجة بخاخات لهذا الباص بعد.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 px-3">التاريخ</th>
                  <th className="py-2 px-3">البخاخ</th>
                  <th className="py-2 px-3">الكود الجديد (30 حرف)</th>
                  <th className="py-2 px-3">النتيجة</th>
                </tr>
              </thead>
              <tbody>
                {busLogs.map((l) => (
                  <tr key={l.id} className="border-b border-slate-800/60">
                    <td className="py-2.5 px-3 font-mono-tech text-xs text-slate-300">
                      {new Date(l.recordedAt).toLocaleDateString('ar-YE')}
                    </td>
                    <td className="py-2.5 px-3 font-bold">بخاخ {l.cylinder}</td>
                    <td className="py-2.5 px-3 font-mono-tech text-xs text-slate-200">{l.newCode}</td>
                    <td className={`py-2.5 px-3 font-bold ${l.status === 'OK' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {l.status === 'OK' ? 'نجحت OK' : `فشلت (${l.errorCode || 'FAIL'})`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
