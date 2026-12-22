import React, { useState } from 'react';
import { Bluetooth, Usb, Search, PlusCircle, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { ConnectionStatusInfo, PairedDevice } from '../types/hiace';
import { autoConnectManager, ProbeDeviceResult } from '../services/autoConnect';

interface Props {
  status: ConnectionStatusInfo;
  autoConnectEnabled: boolean;
  pairedDevices: PairedDevice[];
  onToggleAutoConnect: (val: boolean) => void;
  onClose: () => void;
}

export const AdapterModal: React.FC<Props> = ({
  status,
  autoConnectEnabled,
  pairedDevices,
  onToggleAutoConnect,
  onClose,
}) => {
  const [probing, setProbing] = useState(false);
  const [probeResults, setProbeResults] = useState<ProbeDeviceResult[]>([]);
  const [probeFinishedNoDevice, setProbeFinishedNoDevice] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const handleTryAll = async () => {
    setProbing(true);
    setProbeFinishedNoDevice(false);
    setFeedbackMsg('');
    const res = await autoConnectManager.tryAllNearbyDevices();
    setProbeResults(res.results);
    if (!res.anyWorked) {
      setProbeFinishedNoDevice(true);
    } else {
      setFeedbackMsg('تم الاتصال بالقطعة الحقيقية بنجاح');
    }
    setProbing(false);
  };

  const handleManualBluetooth = async () => {
    setFeedbackMsg('');
    const res = await autoConnectManager.pairManualBluetoothDevice();
    setFeedbackMsg(res.messageAr);
  };

  const handleManualUsb = async () => {
    setFeedbackMsg('');
    const res = await autoConnectManager.pairManualUsbDevice();
    setFeedbackMsg(res.messageAr);
  };

  const handleSwitchToDemo = () => {
    autoConnectManager.switchToMock('تم التحويل للوضع التجريبي يدوياً');
    setFeedbackMsg('تم التحويل إلى وضع تجريبي - بدون قطعة');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
      <div className="bg-[#131A22] border border-slate-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h2 className="text-xl font-bold text-slate-100">إدارة وتوصيل القطعة (الأدابتر)</h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800/70 rounded-lg cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Connection Status */}
        <div
          className={`p-4 rounded-lg border ${
            status.mode === 'mock'
              ? 'bg-amber-500/10 border-amber-500/40 text-amber-200'
              : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
          }`}
        >
          <div className="font-bold text-base">
            {status.mode === 'mock' ? 'وضع تجريبي - بدون قطعة' : 'متصل - قطعة حقيقية'}
          </div>
          <div className="text-sm mt-1">
            {status.deviceName} · {status.capabilityLabelAr}
          </div>
          {status.mode === 'elm327' && (
            <div className="text-xs text-amber-300 mt-2">
              ملاحظة: قطعة ELM327 للقراءة الحية فقط، لبرمجة البخاخات وتنظيف الدبة ركب قطعة ThinkDiag.
            </div>
          )}
        </div>

        {/* Auto-connect toggle */}
        <div className="flex items-center justify-between bg-[#0B0F14] border border-slate-800 rounded-lg p-4">
          <div>
            <div className="font-bold text-slate-100">اتصال تلقائي</div>
            <div className="text-xs text-slate-400">
              يبحث في الخلفية كل 3 ثواني عن أي قطعة بلوتوث أو USB بأي اسم عبر أمر ATZ
            </div>
          </div>
          <button
            onClick={() => onToggleAutoConnect(!autoConnectEnabled)}
            className={`px-5 py-2.5 rounded-lg font-bold text-sm cursor-pointer transition-colors ${
              autoConnectEnabled
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
            }`}
          >
            {autoConnectEnabled ? 'تشغيل' : 'إيقاف'}
          </button>
        </div>

        {/* Pairing Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleManualBluetooth}
            className="flex items-center justify-center gap-2 min-h-[52px] px-4 py-3 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <PlusCircle className="w-5 h-5" />
            إضافة قطعة يدوياً (بلوتوث)
          </button>

          <button
            onClick={handleManualUsb}
            className="flex items-center justify-center gap-2 min-h-[52px] px-4 py-3 bg-slate-800 text-slate-100 border border-slate-700 font-bold rounded-lg hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Usb className="w-5 h-5 text-amber-400" />
            ربط قطعة ThinkDiag (USB)
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleTryAll}
            disabled={probing}
            className="flex-1 flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 bg-slate-800/80 border border-slate-700 text-slate-100 font-bold rounded-lg hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Search className="w-5 h-5 text-emerald-400" />
            {probing ? 'جاري فحص كل القطع القريبة بأمر ATZ...' : 'جرب كل القطع القريبة'}
          </button>

          {status.mode !== 'mock' && (
            <button
              onClick={handleSwitchToDemo}
              className="min-h-[48px] px-4 py-3 bg-slate-900 border border-slate-700 text-slate-300 font-semibold rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              رجوع للوضع التجريبي
            </button>
          )}
        </div>

        {feedbackMsg && (
          <div className="p-3 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-200">
            {feedbackMsg}
          </div>
        )}

        {/* Probe results after testing ALL devices */}
        {probeResults.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-bold text-slate-300">نتيجة تجربة القطع القريبة:</div>
            {probeResults.map((r, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-[#0B0F14] border border-slate-800 rounded-lg text-sm"
              >
                <div className="flex items-center gap-2">
                  {r.transport === 'bluetooth' ? (
                    <Bluetooth className="w-4 h-4 text-sky-400" />
                  ) : (
                    <Usb className="w-4 h-4 text-amber-400" />
                  )}
                  <span className="font-semibold">{r.deviceName}</span>
                </div>
                <span className={r.worked ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                  {r.messageAr}
                </span>
              </div>
            ))}
          </div>
        )}

        {probeFinishedNoDevice && (
          <div className="flex items-center gap-2 p-3 bg-amber-500/10 border border-amber-500/40 rounded-lg text-sm text-amber-200">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>
              لم يتم العثور على قطعة بعد تجربة كل الأجهزة القريبة. تأكد من تركيب القطعة في فيش الباص وتشغيل المفتاح، أو أضفها يدوياً.
            </span>
          </div>
        )}

        {/* Saved manually paired devices */}
        {pairedDevices.length > 0 && (
          <div className="space-y-2 border-t border-slate-800 pt-4">
            <div className="text-sm font-bold text-slate-300">القطع المحفوظة للتعرف التلقائي:</div>
            <div className="space-y-2">
              {pairedDevices.map((d) => (
                <div key={d.id} className="flex items-center justify-between p-3 bg-[#0B0F14] border border-slate-800 rounded-lg text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="font-semibold">{d.deviceName}</span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {d.adapterKind === 'elm327' ? 'ELM327 (قراءة حية)' : 'ThinkDiag (برمجة)'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
