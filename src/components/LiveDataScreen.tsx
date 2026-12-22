import React, { useEffect, useState } from 'react';
import { AlertTriangle, Battery, Flame, Fuel, Gauge, Thermometer } from 'lucide-react';
import { IObdAdapter } from '../services/obdAdapter';
import { LiveData } from '../types/hiace';

interface Props {
  adapter: IObdAdapter;
}

export const LiveDataScreen: React.FC<Props> = ({ adapter }) => {
  const [data, setData] = useState<LiveData>({
    coolantTempC: 0,
    rpm: 0,
    speedKmh: 0,
    batteryVoltage: 0,
    fuelRateLph: 0,
    dpfTempC: 0,
    railPressureMpa: 0,
    dpfSootPercent: 0,
    timestamp: Date.now(),
  });
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let mounted = true;
    const poll = async () => {
      try {
        const next = await adapter.getLiveData();
        if (mounted) {
          setData(next);
          setErrorMsg('');
        }
      } catch {
        if (mounted) {
          setErrorMsg('تعذر قراءة البيانات الحية، تأكد من تشغيل المفتاح وثبات القطعة.');
        }
      }
    };
    void poll();
    const id = setInterval(poll, 1000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [adapter]);

  const isOverheating = data.coolantTempC > 105;

  const gauges = [
    {
      label: 'حرارة المحرك',
      value: `${data.coolantTempC}°C`,
      pid: 'PID 0105 (مؤكد SAE J1979)',
      icon: <Thermometer className={`w-6 h-6 ${isOverheating ? 'text-rose-400' : 'text-amber-400'}`} />,
      danger: isOverheating,
    },
    {
      label: 'دورات المحرك (RPM)',
      value: `${data.rpm}`,
      pid: 'PID 010C (مؤكد SAE J1979)',
      icon: <Gauge className="w-6 h-6 text-sky-400" />,
      danger: false,
    },
    {
      label: 'السرعة',
      value: `${data.speedKmh} كم/س`,
      pid: 'PID 010D (مؤكد SAE J1979)',
      icon: <Gauge className="w-6 h-6 text-emerald-400" />,
      danger: false,
    },
    {
      label: 'ضغط البطارية',
      value: `${data.batteryVoltage.toFixed(2)} V`,
      pid: 'PID 0142 (مؤكد SAE J1979)',
      icon: <Battery className={`w-6 h-6 ${data.batteryVoltage < 12.5 ? 'text-rose-400' : 'text-emerald-400'}`} />,
      danger: data.batteryVoltage > 0 && data.batteryVoltage < 12.2,
    },
    {
      label: 'استهلاك الوقود',
      value: `${data.fuelRateLph.toFixed(1)} لتر/س`,
      pid: 'PID 015E (يحتاج تأكيد على بعض الموديلات)',
      icon: <Fuel className="w-6 h-6 text-amber-300" />,
      danger: false,
    },
    {
      label: 'حرارة دبة الشكمان',
      value: data.dpfTempC > 0 ? `${data.dpfTempC}°C` : 'غير متوفرة',
      pid: 'PID 0178 (يحتاج تأكيد حسب الموديل)',
      icon: <Flame className="w-6 h-6 text-orange-400" />,
      danger: data.dpfTempC > 680,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100">البيانات الحية للمحرك</h1>
          <p className="text-sm text-slate-400 mt-1">
            تحديث تلقائي كل ثانية من كمبيوتر الباص · ضغط مسطرة الديزل: <span className="font-mono-tech text-slate-200">{data.railPressureMpa} MPa</span>
          </p>
        </div>
      </div>

      {isOverheating && (
        <div className="p-4 bg-rose-600/20 border-2 border-rose-500 rounded-xl flex items-center gap-3 text-rose-200 font-extrabold text-base">
          <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0" />
          <span>تحذير أحمر: حرارة المحرك مرتفعة فوق 105 درجة ({data.coolantTempC}°C)! طفي المحرك وافحص الرديتر والمراوح فوراً.</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/40 rounded-lg text-sm text-amber-200">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {gauges.map((g, i) => (
          <div
            key={i}
            className={`rounded-xl p-6 border ${
              g.danger ? 'bg-rose-950/30 border-rose-500' : 'bg-[#131A22] border-slate-800'
            } space-y-3`}
          >
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-slate-300">{g.label}</span>
              {g.icon}
            </div>
            <div className={`font-mono-tech text-4xl font-extrabold ${g.danger ? 'text-rose-400' : 'text-slate-100'}`}>
              {g.value}
            </div>
            <div className="text-xs text-slate-500">{g.pid}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
