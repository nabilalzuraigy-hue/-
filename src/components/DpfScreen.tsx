import React, { useEffect, useState } from 'react';
import { Flame, ShieldAlert } from 'lucide-react';
import { Bus, ConnectionStatusInfo, DpfLog, LiveData } from '../types/hiace';
import { resolveBusBrandAndModel } from '../data/vehicleCatalog';
import { IObdAdapter } from '../services/obdAdapter';

interface Props {
  bus: Bus | null;
  adapter: IObdAdapter;
  connectionStatus: ConnectionStatusInfo;
  dpfLogs: DpfLog[];
  onSaveDpfLog: (log: Omit<DpfLog, 'id' | 'ownerId' | 'recordedAt'>) => Promise<void>;
  onSelectBusScreen: () => void;
}

export const DpfScreen: React.FC<Props> = ({
  bus,
  adapter,
  connectionStatus,
  dpfLogs,
  onSaveDpfLog,
  onSelectBusScreen,
}) => {
  const [live, setLive] = useState<LiveData | null>(null);
  const [running, setRunning] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [dpfTemp, setDpfTemp] = useState(280);
  const [sootPct, setSootPct] = useState(68);
  const [countdownSec, setCountdownSec] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    let active = true;
    adapter
      .getLiveData()
      .then((d) => {
        if (active) {
          setLive(d);
          if (d.dpfTempC > 0) setDpfTemp(d.dpfTempC);
          if (d.dpfSootPercent > 0) setSootPct(d.dpfSootPercent);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [adapter]);

  useEffect(() => {
    if (!running || countdownSec <= 0) return;
    const t = setInterval(() => setCountdownSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [running, countdownSec]);

  if (!bus) {
    return (
      <div className="bg-[#131A22] border border-slate-800 rounded-xl p-8 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-100">اختر باصاً أولاً</h2>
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

  const handleStartRegen = async () => {
    setRunning(true);
    setProgressPct(0);
    setCountdownSec(1200); // 20 min counter
    setStatusMsg('');
    const sootBefore = sootPct;
    let maxTemp = dpfTemp;

    const res = await adapter.startDpfRegeneration((pct, tempC, soot) => {
      setProgressPct(pct);
      setDpfTemp(tempC);
      setSootPct(soot);
      if (tempC > maxTemp) maxTemp = tempC;
    });

    setStatusMsg(res.messageAr);
    setRunning(false);
    setCountdownSec(0);

    await onSaveDpfLog({
      busId: bus.id,
      plateNumber: bus.plateNumber,
      sootBefore,
      sootAfter: sootPct,
      maxTemp,
      status: res.ok ? 'OK' : 'FAIL',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-100">تنظيف دبة الشكمان - فلتر الدخان (DPF)</h1>
        <p className="text-sm text-slate-300 mt-1">
          فلتر في الشكمان يمسك الدخان الأسود، إذا تقفلت السيارة تضعف وتأكل ديزل. ({busMeta.brandAr} {busMeta.modelAr} {bus.modelYear} - {bus.engine})
        </p>
      </div>

      {!bus.hasDpf || bus.fuelType !== 'diesel' ? (
        <div className="bg-[#131A22] border border-amber-500/40 rounded-xl p-6 space-y-2">
          <div className="font-bold text-lg text-amber-300">هذا الموديل لا يحتوي على دبة شكمان (DPF)</div>
          <p className="text-sm text-slate-300">
            {busMeta.brandAr} {busMeta.modelAr} {bus.modelYear} محرك {bus.engine} غير مسجل كمركبة مزودة بفلتر الدخان الديزل. لذلك تم إخفاء زر تنظيف دبة الشكمان لهذه السيارة.
          </p>
        </div>
      ) : (
        <div className="bg-[#131A22] border border-slate-800 rounded-xl p-6 space-y-6">
          {isElmReadOnly && (
            <div className="p-4 bg-rose-600/15 border border-rose-500/50 rounded-xl flex items-center gap-3 text-rose-200 font-bold">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
              <span>هذه القطعة تقرأ فقط، لتنظيف دبة الشكمان ركب قطعة ThinkDiag.</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-400">نسبة انسداد الدبة بالدخان</div>
              <div className={`font-mono-tech text-3xl font-extrabold mt-1 ${sootPct > 65 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {sootPct}%
              </div>
            </div>
            <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-400">حرارة دبة الشكمان</div>
              <div className="font-mono-tech text-3xl font-extrabold text-orange-400 mt-1">{dpfTemp}°C</div>
            </div>
            <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-400">العداد التنازلي / التقدم</div>
              <div className="font-mono-tech text-3xl font-extrabold text-slate-100 mt-1">
                {running ? `${progressPct}%` : 'جاهز'}
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400">
            شروط الأمان: لا يبدأ التنظيف إلا والباص واقف تماماً (السرعة {live?.speedKmh ?? 0} كم/س) وحرارة المحرك طبيعية ({live?.coolantTempC ?? 85}°C).
          </div>

          <button
            onClick={handleStartRegen}
            disabled={isElmReadOnly || running}
            className="flex items-center justify-center gap-2 min-h-[54px] px-7 py-3 bg-orange-500 text-slate-950 font-extrabold rounded-lg hover:bg-orange-400 transition-colors cursor-pointer disabled:opacity-40"
          >
            <Flame className="w-5 h-5" />
            {running ? `جاري تنظيف دبة الشكمان... (${progressPct}%)` : 'بدء تنظيف دبة الشكمان'}
          </button>

          {statusMsg && (
            <div className="p-4 bg-[#0B0F14] border border-slate-700 rounded-lg text-sm font-bold text-slate-200">
              {statusMsg}
            </div>
          )}
        </div>
      )}

      {dpfLogs.filter((l) => l.busId === bus.id).length > 0 && (
        <div className="bg-[#131A22] border border-slate-800 rounded-xl p-5 space-y-3">
          <h3 className="text-lg font-bold text-slate-100">سجل تنظيف دبة الشكمان</h3>
          <div className="space-y-2">
            {dpfLogs
              .filter((l) => l.busId === bus.id)
              .map((l) => (
                <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 p-3 bg-[#0B0F14] border border-slate-800 rounded-lg text-sm">
                  <span>{new Date(l.recordedAt).toLocaleDateString('ar-YE')}</span>
                  <span className="font-mono-tech">الانسداد: {l.sootBefore}% ← {l.sootAfter}%</span>
                  <span className={l.status === 'OK' ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                    {l.status === 'OK' ? 'تم التنظيف بنجاح' : 'توقف'}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
