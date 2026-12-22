import React, { useState } from 'react';
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  FileText,
  Printer,
  Save,
  Search,
  Trash2,
  ZoomIn,
  X,
} from 'lucide-react';
import {
  AiDiagnosisResponse,
  Bus,
  ConnectionStatusInfo,
  LiveData,
  ManualCorrection,
  RepairRecord,
  VehicleBrand,
  VehicleModel,
} from '../types/hiace';
import { IObdAdapter } from '../services/obdAdapter';
import { lookupDtcForBus } from '../data/dtcDatabase';
import { findPartForCode } from '../data/partsImages';
import { resolveBusBrandAndModel } from '../data/vehicleCatalog';
import { askAiDifficultDiagnosis } from '../services/aiDiagnosticClient';
import { PrintReportData, createDemoA4Report } from './PrintReportModal';

interface Props {
  bus: Bus | null;
  adapter: IObdAdapter;
  connectionStatus: ConnectionStatusInfo;
  manualCorrections: ManualCorrection[];
  repairs: RepairRecord[];
  engineerName: string;
  workshopName: string;
  initialFocusAi?: boolean;
  onSaveInspection: (dtcs: string[], notes: string, aiUsed: boolean, manuallyVerified: boolean) => Promise<void>;
  onSaveManualCorrection: (
    code: string,
    modelYearRange: string,
    engine: Bus['engine'],
    meaningAr: string,
    source: 'manual' | 'ai_feedback',
    aiWasCorrect?: boolean,
    brand?: VehicleBrand,
    model?: VehicleModel
  ) => Promise<void>;
  onOpenPrintReport: (report: PrintReportData) => void;
  onSelectBusScreen: () => void;
}

export const DiagnosticsScreen: React.FC<Props> = ({
  bus,
  adapter,
  connectionStatus,
  manualCorrections,
  repairs,
  engineerName,
  workshopName,
  initialFocusAi,
  onSaveInspection,
  onSaveManualCorrection,
  onOpenPrintReport,
  onSelectBusScreen,
}) => {
  const [dtcs, setDtcs] = useState<string[]>([]);
  const [scanning, setScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState('');
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [manualInputs, setManualInputs] = useState<Record<string, string>>({});
  const [verifiedCodes, setVerifiedCodes] = useState<Record<string, boolean>>({});
  const [fixedSummaryAr, setFixedSummaryAr] = useState('');
  const [zoomedImage, setZoomedImage] = useState<{ src: string; caption: string } | null>(null);

  // Gemini Difficult Fault AI state
  const [symptomsAr, setSymptomsAr] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiDiagnosisResponse | null>(null);
  const [aiError, setAiError] = useState('');
  const [aiFeedbackChoice, setAiFeedbackChoice] = useState<'yes' | 'no' | null>(null);
  const [aiCorrectText, setAiCorrectText] = useState('');
  const [aiUsed, setAiUsed] = useState(false);
  const [savingDoneMsg, setSavingDoneMsg] = useState('');

  if (!bus) {
    return (
      <div className="bg-[#131A22] border border-slate-800 rounded-xl p-8 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-100">اختر سيارة أو باصاً أولاً قبل الفحص</h2>
        <p className="text-sm text-slate-400">
          دكتور هايس يربط كل كود بنوع السيارة وسنة الصنع ونوع المحرك حتى لا تختلط أكواد الموديلات.
        </p>
        <button
          onClick={onSelectBusScreen}
          className="px-6 py-3 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 cursor-pointer"
        >
          اختيار أو إضافة سيارة
        </button>
      </div>
    );
  }

  const busMeta = resolveBusBrandAndModel(bus);
  const busYearRange = `${bus.modelYear}`;

  const matchesCorrectionToBus = (m: ManualCorrection): boolean => {
    const corrBrand = m.brand || 'Toyota';
    const corrModel = m.model || 'Hiace';
    return (
      corrBrand === busMeta.brand &&
      corrModel === busMeta.model &&
      m.engine === bus.engine
    );
  };

  const findManualForCode = (code: string): ManualCorrection | undefined => {
    return manualCorrections.find(
      (m) =>
        m.code.toUpperCase() === code.toUpperCase() &&
        matchesCorrectionToBus(m) &&
        (m.modelYearRange === busYearRange || m.modelYearRange === String(bus.modelYear))
    );
  };

  const handleReadDtcs = async () => {
    setScanning(true);
    setScanMessage('');
    setSavingDoneMsg('');
    try {
      const codes = await adapter.readDTCs();
      setDtcs(codes);
      if (codes.length === 0) {
        setScanMessage('لا توجد أي أعطال مسجلة في ذاكرة الكمبيوتر حالياً.');
      } else {
        setScanMessage(
          `تمت قراءة ${codes.length} أكواد أعطال من ${busMeta.brandAr} ${busMeta.modelAr} (${bus.plateNumber}).`
        );
      }
    } catch {
      setScanMessage('فشل الاتصال بالقطعة أثناء قراءة الأعطال، تأكد من تركيب القطعة وتشغيل المفتاح.');
    } finally {
      setScanning(false);
    }
  };

  const handleClearDtcs = async () => {
    setClearConfirmOpen(false);
    const res = await adapter.clearDTCs();
    setScanMessage(res.messageAr);
    if (res.ok) {
      setDtcs([]);
    }
  };

  const handleSaveManual = async (code: string) => {
    const text = (manualInputs[code] || '').trim();
    if (!text) return;
    await onSaveManualCorrection(
      code,
      busYearRange,
      bus.engine,
      text,
      'manual',
      undefined,
      busMeta.brand,
      busMeta.model
    );
    setManualInputs((prev) => ({ ...prev, [code]: '' }));
  };

  const handleAskAi = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      let live: Partial<LiveData> = {};
      try {
        live = await adapter.getLiveData();
      } catch {
        // proceed with available data
      }
      const res = await askAiDifficultDiagnosis({
        bus,
        dtcs,
        liveData: live,
        manualCorrections: manualCorrections.filter(matchesCorrectionToBus),
        repairHistory: repairs.filter((r) => r.busId === bus.id),
        symptomsAr,
      });
      setAiResult(res);
      setAiUsed(true);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'الذكاء يحتاج إنترنت، الآن استخدم التشخيص اليدوي');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveAiFeedback = async () => {
    if (aiFeedbackChoice === null) return;
    const targetCode = dtcs[0] || 'GENERAL';
    const meaning =
      aiFeedbackChoice === 'yes'
        ? aiResult?.possibilities?.[0]?.titleAr || 'تم تأكيد تحليل الذكاء'
        : aiCorrectText.trim() || 'تشخيص مصحح يدوياً';
    await onSaveManualCorrection(
      targetCode,
      busYearRange,
      bus.engine,
      meaning,
      'ai_feedback',
      aiFeedbackChoice === 'yes',
      busMeta.brand,
      busMeta.model
    );
    setAiCorrectText('');
    setSavingDoneMsg(
      `تم حفظ تقييمك والتشخيص الصح لـ ${busMeta.brandAr} ${busMeta.modelAr} ${bus.modelYear} للمرات القادمة.`
    );
  };

  const handleSaveInspectionRecord = async () => {
    const anyVerified = Object.values(verifiedCodes).some(Boolean);
    await onSaveInspection(dtcs, fixedSummaryAr, aiUsed, anyVerified);
    setSavingDoneMsg(`تم حفظ نتيجة الفحص للوحة ${bus.plateNumber}.`);
  };

  const handleOpenPdf = () => {
    const reportDtcs = dtcs.map((code) => {
      const lookup = lookupDtcForBus(code, bus.modelYear, bus.engine, busMeta.brand, busMeta.model);
      const manual = findManualForCode(code);
      return { code, entry: lookup.matchedEntry, manualCorrection: manual };
    });
    onOpenPrintReport({
      kind: 'inspection',
      workshopName,
      engineerName,
      bus,
      dateIso: new Date().toISOString(),
      dtcs: reportDtcs,
      fixedSummaryAr,
      aiUsed,
      manuallyVerified: Object.values(verifiedCodes).some(Boolean),
      symptomsAr: symptomsAr.trim() || undefined,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Scan Controls */}
      <section className="bg-[#131A22] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-100">فحص الأعطال (DTC)</h1>
            <p className="text-sm sm:text-base font-bold text-amber-300 mt-1">
              {busMeta.brandAr} {busMeta.modelAr} {bus.modelYear} - {bus.engine}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {bus.modelName} · الوقود: {bus.fuelType === 'diesel' ? 'ديزل' : 'بترول'} · لوحة {bus.plateNumber}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleReadDtcs}
              disabled={scanning}
              className="flex items-center gap-2 min-h-[50px] px-6 py-3 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Search className="w-5 h-5" />
              {scanning ? 'جاري قراءة الكمبيوتر...' : 'قراءة الأعطال الآن'}
            </button>

            <button
              onClick={() => setClearConfirmOpen(true)}
              disabled={dtcs.length === 0}
              className="flex items-center gap-2 min-h-[50px] px-5 py-3 bg-rose-600/20 border border-rose-500/40 text-rose-300 font-bold rounded-lg hover:bg-rose-600/30 transition-colors cursor-pointer disabled:opacity-40"
            >
              <Trash2 className="w-5 h-5" />
              مسح الأعطال
            </button>

            <button
              onClick={handleOpenPdf}
              className="flex items-center gap-2 min-h-[50px] px-5 py-3 bg-slate-800 border border-slate-700 text-slate-100 font-bold rounded-lg hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Printer className="w-5 h-5 text-amber-400" />
              طباعة تقرير PDF
            </button>

            <button
              type="button"
              onClick={() => onOpenPrintReport(createDemoA4Report(workshopName, engineerName))}
              className="flex items-center gap-2 min-h-[50px] px-4 py-3 bg-[#0B0F14] border border-amber-500/40 text-amber-300 font-bold text-sm rounded-lg hover:bg-amber-500/10 transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4 shrink-0" />
              معاينة تقرير A4
            </button>
          </div>
        </div>

        {scanMessage && (
          <div className="p-3 bg-[#0B0F14] border border-slate-700 rounded-lg text-sm text-slate-200">
            {scanMessage}
          </div>
        )}

        {clearConfirmOpen && (
          <div className="p-4 bg-rose-950/50 border border-rose-500/50 rounded-xl space-y-3">
            <div className="flex items-center gap-2 text-rose-300 font-bold">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>تحذير مهم: لا تمسح العطل قبل إصلاحه، المسح يخفي العطل مؤقتاً فقط.</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleClearDtcs}
                className="px-5 py-2.5 bg-rose-600 text-white font-bold rounded-lg hover:bg-rose-500 cursor-pointer"
              >
                نعم، تم الإصلاح وأريد المسح
              </button>
              <button
                onClick={() => setClearConfirmOpen(false)}
                className="px-5 py-2.5 bg-slate-800 text-slate-200 font-semibold rounded-lg hover:bg-slate-700 cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        )}
      </section>

      {/* DTC Results List */}
      {dtcs.length > 0 && (
        <section className="space-y-4">
          {dtcs.map((code) => {
            const lookup = lookupDtcForBus(code, bus.modelYear, bus.engine, busMeta.brand, busMeta.model);
            const manual = findManualForCode(code);
            const part = findPartForCode(code, busMeta.key, bus.fuelType);
            const entry = lookup.matchedEntry;
            const isVerifiedChecked = Boolean(verifiedCodes[code]);

            return (
              <article key={code} className="bg-[#131A22] border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono-tech text-2xl font-extrabold text-amber-400">{code}</span>
                    {entry && (
                      <span className="text-sm text-slate-400">
                        {busMeta.brandAr} {busMeta.modelAr} · {entry.system} · الخطورة: {entry.severity} · {entry.modelYear} ({entry.engine})
                      </span>
                    )}
                    {entry && entry.verificationStatus !== 'مؤكد' && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-500/40 rounded px-2 py-0.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        غير مؤكد
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => setVerifiedCodes((prev) => ({ ...prev, [code]: !prev[code] }))}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm cursor-pointer transition-colors ${
                      isVerifiedChecked
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isVerifiedChecked ? 'تم تأكيد الفحص اليدوي' : 'تأكيد الفحص اليدوي'}
                  </button>
                </div>

                {/* Priority 1: Saved Manual Meaning vs General Meaning vs Unregistered */}
                {manual ? (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg space-y-1">
                    <div className="text-xs font-bold text-emerald-400">
                      هذا المعنى من خبرتك السابقة في {busMeta.brandAr} {busMeta.modelAr} {manual.modelYearRange} ({manual.engineerName})
                    </div>
                    <div className="text-lg font-bold text-slate-100">{manual.manualMeaningAr}</div>
                  </div>
                ) : lookup.isUnregisteredForModel ? (
                  <div className="p-4 bg-amber-500/10 border border-amber-500/40 rounded-lg text-amber-200 font-semibold">
                    هذا الكود غير مسجل لموديل {busMeta.brandAr} {busMeta.modelAr} ({bus.engine})، راجع الخانة اليدوية.
                  </div>
                ) : (
                  entry && (
                    <div className="space-y-3">
                      <div className="p-3 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-300">
                        هذا المعنى عام لـ {busMeta.brandAr} {busMeta.modelAr}، تأكد من مطابقته لموديل سيارتك، إذا كان مختلفاً صححه في الخانة أسفل.
                      </div>

                      {entry.verificationStatus !== 'مؤكد' && (
                        <div className="p-3 bg-amber-500/15 border border-amber-500/50 rounded-lg text-sm text-amber-300 font-bold flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                          <span>تنبيه أصفر: هذا الكود غير مؤكد لهذا الموديل ويحتاج تأكيد يدوي قبل إخبار الزبون ({entry.verificationStatus})</span>
                        </div>
                      )}

                      <h3 className="text-xl font-bold text-slate-100">{entry.titleAr}</h3>
                      <p className="text-sm text-slate-300 leading-relaxed">{entry.descriptionAr}</p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-4">
                          <div className="text-xs font-bold text-slate-400 mb-2">الأسباب المحتملة مرتبة:</div>
                          <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-200">
                            {entry.possibleCausesAr.map((cause, idx) => (
                              <li key={idx}>{cause}</li>
                            ))}
                          </ol>
                        </div>
                        <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-4 space-y-2">
                          <div className="text-xs font-bold text-slate-400">ماذا تفحص أولاً:</div>
                          <p className="text-sm text-amber-200">{entry.recommendedActionAr}</p>
                          <p className="text-xs text-slate-400 pt-1">
                            الكود يشير إلى احتمال خلل في القطعة، يلزم فحص فيش وأسلاك القطعة قبل التغيير.
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                )}

                {/* Part Images Comparison + Location */}
                {part && (
                  <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-base text-slate-100">القطعة المرتبطة: {part.nameAr}</div>
                      <span className="text-xs text-slate-400">{part.disclaimerAr}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { src: part.healthyImage, label: 'السليمة (الجديدة)' },
                        { src: part.faultyImage, label: 'الخربانة / الوسخة' },
                        { src: part.locationImage, label: part.locationCaptionAr },
                      ].map((imgItem, idx) => (
                        <div key={idx} className="bg-[#131A22] border border-slate-800 rounded-lg p-2 space-y-2">
                          <img
                            src={imgItem.src}
                            alt={imgItem.label}
                            className="w-full h-36 object-contain rounded"
                          />
                          <div className="flex items-center justify-between gap-2 px-1">
                            <span className="text-xs text-slate-300">{imgItem.label}</span>
                            <button
                              onClick={() => setZoomedImage({ src: imgItem.src, caption: imgItem.label })}
                              className="p-1.5 bg-slate-800 text-slate-200 rounded hover:bg-slate-700 cursor-pointer"
                              title="تكبير الصورة"
                            >
                              <ZoomIn className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Manual Correction Input Under Every Code */}
                <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-4 space-y-2">
                  <label className="block text-sm font-bold text-slate-200">
                    المعنى الصح في باصك / سيارتك - اكتب يدوياً ({busMeta.brandAr} {busMeta.modelAr} {bus.modelYear} · {bus.engine})
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={manualInputs[code] || ''}
                      onChange={(e) => setManualInputs((prev) => ({ ...prev, [code]: e.target.value }))}
                      placeholder={`مثال: في ${busMeta.modelAr} ${bus.modelYear} هذا الكود معناه كذا...`}
                      className="flex-1 bg-[#131A22] border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                    <button
                      onClick={() => handleSaveManual(code)}
                      className="px-5 py-2.5 bg-slate-800 border border-slate-600 text-slate-100 font-bold text-sm rounded-lg hover:bg-slate-700 cursor-pointer whitespace-nowrap"
                    >
                      حفظ المعنى لموديلي
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {/* Save Inspection Notes */}
          <div className="bg-[#131A22] border border-slate-800 rounded-xl p-5 space-y-3">
            <label className="block text-sm font-bold text-slate-200">ما تم إصلاحه وملاحظات الفحص لحفظها بالسجل</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={fixedSummaryAr}
                onChange={(e) => setFixedSummaryAr(e.target.value)}
                placeholder="مثال: تم تنظيف فيش الحساس وتغيير الفلتر"
                className="flex-1 bg-[#0B0F14] border border-slate-700 rounded-lg px-4 py-3 text-sm text-slate-100"
              />
              <button
                onClick={handleSaveInspectionRecord}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-500 cursor-pointer whitespace-nowrap"
              >
                <Save className="w-4 h-4" />
                حفظ الفحص للسيارة
              </button>
            </div>
            {savingDoneMsg && <div className="text-sm text-emerald-400 font-semibold">{savingDoneMsg}</div>}
          </div>
        </section>
      )}

      {/* Ask AI - Difficult Fault Diagnosis Section */}
      <section
        id="ai-diagnosis-section"
        className={`bg-[#131A22] border rounded-xl p-5 space-y-4 ${
          initialFocusAi ? 'border-indigo-500' : 'border-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-100 flex items-center gap-2">
              <Brain className="w-5 h-5 text-indigo-400" />
              اسأل الذكاء - تشخيص صعب ({busMeta.brandAr} {busMeta.modelAr} {bus.modelYear} · {bus.engine})
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              يستخدم فقط للأعطال الصعبة (3 أكواد مع بعض، عطل يرجع بعد الإصلاح، أو عطل أول مرة تشوفه). يرسل نوع السيارة والموديل والمحرك والأكواد والبيانات الحية بدون إرسال اسم الزبون أو تلفونه.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={symptomsAr}
            onChange={(e) => setSymptomsAr(e.target.value)}
            placeholder="أعراض الزبون: مثل السيارة تتقطع الصباح أو تضعف في الطلوع..."
            className="flex-1 bg-[#0B0F14] border border-slate-700 rounded-lg px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500"
          />
          <button
            onClick={handleAskAi}
            disabled={aiLoading}
            className="flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <Brain className="w-5 h-5" />
            {aiLoading ? 'جاري التحليل...' : 'اسأل الذكاء - تشخيص صعب'}
          </button>
        </div>

        {aiError && (
          <div className="p-4 bg-amber-500/10 border border-amber-500/40 rounded-lg text-sm font-bold text-amber-200">
            {aiError}
          </div>
        )}

        {aiResult && (
          <div className="bg-[#0B0F14] border border-indigo-500/40 rounded-xl p-5 space-y-4">
            <div className="space-y-3">
              {aiResult.possibilities.map((p, idx) => (
                <div key={idx} className="p-4 bg-[#131A22] border border-slate-800 rounded-lg space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-100">
                      الاحتمال {idx === 0 ? 'الأول' : idx === 1 ? 'الثاني' : 'الثالث'}: {p.titleAr}
                    </span>
                    <span className="font-mono-tech font-bold text-indigo-400">{p.probabilityPercent}%</span>
                  </div>
                  <div className="text-sm text-amber-300">ماذا أفحص أولاً: {p.firstCheckAr}</div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs font-bold text-amber-200">
              {aiResult.warningAr}
            </div>

            {/* Learning Feedback Box */}
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <div className="text-sm font-bold text-slate-200">هل كان تشخيص الذكاء صح؟</div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setAiFeedbackChoice('yes')}
                  className={`px-4 py-2 rounded-lg font-bold text-sm cursor-pointer ${
                    aiFeedbackChoice === 'yes' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  نعم
                </button>
                <button
                  onClick={() => setAiFeedbackChoice('no')}
                  className={`px-4 py-2 rounded-lg font-bold text-sm cursor-pointer ${
                    aiFeedbackChoice === 'no' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  لا
                </button>
              </div>
              {aiFeedbackChoice === 'no' && (
                <input
                  type="text"
                  value={aiCorrectText}
                  onChange={(e) => setAiCorrectText(e.target.value)}
                  placeholder="ما هو التشخيص الصح؟ اكتبه هنا ليحفظه التطبيق لنفس الموديل"
                  className="w-full bg-[#131A22] border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-slate-100"
                />
              )}
              {aiFeedbackChoice !== null && (
                <button
                  onClick={handleSaveAiFeedback}
                  className="px-5 py-2.5 bg-amber-500 text-slate-950 font-bold text-sm rounded-lg hover:bg-amber-400 cursor-pointer"
                >
                  حفظ التقييم لموديل {busMeta.modelAr} {bus.modelYear}
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Zoom Image Modal */}
      {zoomedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setZoomedImage(null)}
        >
          <div
            className="bg-[#131A22] border border-slate-700 rounded-xl max-w-2xl w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-100">{zoomedImage.caption}</span>
              <button
                onClick={() => setZoomedImage(null)}
                className="p-2 bg-slate-800 rounded-lg text-slate-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img src={zoomedImage.src} alt={zoomedImage.caption} className="w-full max-h-[70vh] object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
