import React from 'react';
import { Printer, X, MessageCircle, FileCheck2 } from 'lucide-react';
import { Bus, DtcEntry, ManualCorrection, RepairRecord } from '../types/hiace';
import { findPartForCode } from '../data/partsImages';
import { lookupDtcForBus } from '../data/dtcDatabase';
import { resolveBusBrandAndModel } from '../data/vehicleCatalog';
import { buildWhatsAppHref } from '../services/whatsappHelper';

export interface PrintInspectionReportData {
  kind: 'inspection';
  workshopName: string;
  engineerName: string;
  bus: Bus;
  dateIso: string;
  dtcs: {
    code: string;
    entry?: DtcEntry;
    manualCorrection?: ManualCorrection;
  }[];
  fixedSummaryAr: string;
  aiUsed: boolean;
  manuallyVerified: boolean;
  reportCode?: string;
  vin?: string;
  symptomsAr?: string;
  liveSummary?: {
    coolantTempC?: number;
    railPressureMpa?: number;
    batteryVoltage?: number;
    rpm?: number;
  };
  isDemo?: boolean;
}

export interface PrintPerformanceReportData {
  kind: 'performance';
  workshopName: string;
  engineerName: string;
  bus?: Bus;
  dateIso: string;
  totalInspections: number;
  repairs: RepairRecord[];
  returnedCount: number;
  successRatePercent: number;
  totalCostYemeni: number;
  totalSavingsYemeni?: number;
  monthlyInjectors?: number;
  monthlyDpfCleaned?: number;
  reportCode?: string;
  isDemo?: boolean;
}

export type PrintReportData = PrintInspectionReportData | PrintPerformanceReportData;

export function createDemoA4Report(
  workshopName = 'ورشة النخبة لفحص السيارات',
  engineerName = 'المهندس أبو محمد'
): PrintInspectionReportData {
  const demoBus: Bus = {
    id: 'demo_a4_hiace_1kd',
    ownerId: 'demo',
    brand: 'Toyota',
    model: 'Hiace',
    vehicleKey: 'hiace',
    ownerName: 'عبدالله صالح الحميري',
    phone: '774512390',
    plateNumber: 'صنعاء 18452',
    modelName: 'تويوتا هايس سقف عالي (ديزل)',
    modelYear: 2016,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    hasDpf: false,
    currentMileage: 214800,
    recordedAt: new Date().toISOString(),
  };

  const demoCodes = ['P0087', 'P1228', 'P1272'];
  const dtcs = demoCodes.map((code) => {
    const lookup = lookupDtcForBus(code, demoBus.modelYear, demoBus.engine, 'Toyota', 'Hiace');
    return {
      code,
      entry: lookup.matchedEntry,
    };
  });

  return {
    kind: 'inspection',
    workshopName: workshopName.trim() || 'ورشة النخبة لفحص السيارات',
    engineerName: engineerName.trim() || 'المهندس أبو محمد',
    bus: demoBus,
    dateIso: new Date().toISOString(),
    dtcs,
    symptomsAr: 'ضعف عزم واضح عند الطلوع مع تأخر تشغيل في الصباح وإضاءة لمبة فحص المحرك.',
    liveSummary: {
      coolantTempC: 86,
      railPressureMpa: 32.4,
      batteryVoltage: 12.6,
      rpm: 780,
    },
    fixedSummaryAr:
      'تم فحص ضفيرة وفيش صمام التحكم SCV وتنظيفه، واستبدال فلتر الديزل بفلتر أصلي وتنفيس الهواء من دائرة السحب، وفحص أسلاك صمام تصريف ضغط المسطرة والتأكد من ثبات الضغط على 32.4 ميجاباسكال عند التشغيل.',
    aiUsed: false,
    manuallyVerified: true,
    reportCode: 'DH-DEMO-A4',
    vin: 'JTFHT02P000184521',
    isDemo: true,
  };
}

interface Props {
  report: PrintReportData;
  onClose: () => void;
}

export const PrintReportModal: React.FC<Props> = ({ report, onClose }) => {
  const formattedDate = new Date(report.dateIso).toLocaleString('ar-YE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const reportSerial =
    report.reportCode ||
    `DH-${new Date(report.dateIso).toISOString().slice(2, 10).replace(/-/g, '')}-${report.kind === 'inspection' ? 'INSP' : 'PERF'}`;

  const vehicleMeta = report.bus ? resolveBusBrandAndModel(report.bus) : null;
  const vehicleFullLabel =
    report.bus && vehicleMeta
      ? `${vehicleMeta.brandAr} ${vehicleMeta.modelAr} ${report.bus.modelYear} (${report.bus.engine})`
      : 'المركبة';

  const buildWhatsAppSummary = (): string => {
    if (report.kind === 'inspection') {
      const codesText = report.dtcs.length
        ? report.dtcs
            .map(
              (d) =>
                `${d.code}: ${d.manualCorrection?.manualMeaningAr || d.entry?.titleAr || 'كود مسجل يدوياً'}`
            )
            .join('\n')
        : 'لا توجد أعطال مسجلة';
      return `تقرير فحص دكتور هايس (${reportSerial})\nالورشة: ${report.workshopName}\nالزبون: ${report.bus.ownerName}\nرقم اللوحة: ${report.bus.plateNumber}\nالمركبة: ${vehicleFullLabel} - ${report.bus.modelName}\nالأعطال:\n${codesText}\n${report.fixedSummaryAr ? `ما تم إصلاحه: ${report.fixedSummaryAr}\n` : ''}تنبيه: الكود يشير إلى احتمال خلل في القطعة المذكورة، يلزم فحص فيش وأسلاك القطعة قبل التغيير.`;
    }
    return `تقرير أداء الإصلاحات - دكتور هايس (${reportSerial})\nالورشة: ${report.workshopName}\n${report.bus ? `المركبة: ${vehicleFullLabel} · ${report.bus.plateNumber} (${report.bus.ownerName})\n` : ''}عدد الفحوصات: ${report.totalInspections}\nنسبة نجاح الإصلاحات: ${report.successRatePercent}%`;
  };

  const targetPhone = report.kind === 'inspection' ? report.bus.phone : report.bus?.phone || '';
  const waHref = buildWhatsAppHref(targetPhone, buildWhatsAppSummary());

  return (
    <div
      className="print-modal-backdrop fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-3 sm:p-6"
      dir="rtl"
    >
      <div className="print-only-container bg-white text-slate-900 rounded-xl w-full max-w-[215mm] shadow-2xl my-2 sm:my-4 border border-slate-300">
        {/* Top Action Bar (hidden on print) */}
        <div className="no-print bg-slate-900 text-white px-4 sm:px-6 py-3.5 rounded-t-xl flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <div className="font-bold text-sm sm:text-base">
                {report.isDemo ? 'معاينة تقرير هندسي جاهز للطباعة (A4)' : 'معاينة التقرير الهندسي الجاهز للطباعة (A4)'}
              </div>
              <div className="text-[11px] text-slate-400">
                منسق بالكامل لمقاس A4 بدون اقتصاص أو تداخل عند الحفظ بصيغة PDF
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-2 min-h-[44px] px-5 py-2 bg-amber-500 text-slate-950 font-extrabold text-sm rounded-lg hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              طباعة A4 / حفظ PDF
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 min-h-[44px] px-4 py-2 bg-emerald-600 text-white font-bold text-sm rounded-lg hover:bg-emerald-500 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              إرسال واتساب
            </a>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center bg-slate-800 text-slate-200 rounded-lg hover:bg-slate-700 cursor-pointer"
              aria-label="إغلاق المعاينة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable A4 Sheet */}
        <div className="print-sheet p-5 sm:p-8 space-y-5 text-slate-900 text-right">
          {/* Formal A4 Document Header */}
          <header className="print-avoid-break border-b-2 border-slate-900 pb-4 flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-950">
                  {report.kind === 'inspection'
                    ? 'دكتور هايس — تقرير فحص وتشخيص هندسي معتمد'
                    : 'دكتور هايس — تقرير أداء الورشة وسجل الإصلاحات'}
                </h1>
                {report.isDemo && (
                  <span className="border border-amber-700 bg-amber-100 text-amber-950 text-[11px] font-extrabold px-2.5 py-0.5 rounded">
                    نموذج معاينة A4
                  </span>
                )}
              </div>
              <p className="text-sm font-bold text-slate-800">
                الورشة: {report.workshopName} · المهندس المسؤول: {report.engineerName}
              </p>
            </div>

            <div className="text-xs text-slate-700 space-y-1 bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 min-w-[210px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 font-semibold">رقم المرجع:</span>
                <span className="font-mono-tech font-bold text-slate-950">{reportSerial}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 font-semibold">التاريخ:</span>
                <span className="font-semibold text-slate-900">{formattedDate}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 font-semibold">مقاس الطباعة:</span>
                <span className="font-mono-tech font-bold text-slate-900">A4</span>
              </div>
            </div>
          </header>

          {/* Vehicle & Owner Specification Grid */}
          {report.bus && (
            <section className="print-avoid-break bg-slate-50 border border-slate-300 rounded-lg p-4 space-y-3">
              <div className="text-xs font-extrabold text-slate-700 border-b border-slate-200 pb-1.5">
                أولاً: بيانات المركبة وصاحبها
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">اسم صاحب المركبة</div>
                  <div className="font-bold text-slate-950 mt-0.5">{report.bus.ownerName}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">رقم اللوحة</div>
                  <div className="font-bold font-mono-tech text-slate-950 mt-0.5">{report.bus.plateNumber}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">رقم التلفون</div>
                  <div className="font-bold font-mono-tech text-slate-950 mt-0.5">{report.bus.phone}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">قراءة العداد الحالي</div>
                  <div className="font-bold font-mono-tech text-slate-950 mt-0.5">
                    {report.bus.currentMileage.toLocaleString('en-US')} كم
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-[11px] text-slate-500 font-semibold">الشركة والموديل وسنة الصنع</div>
                  <div className="font-bold text-slate-950 mt-0.5">
                    {vehicleMeta?.brandAr} {vehicleMeta?.modelAr} · {report.bus.modelName} ({report.bus.modelYear})
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">المحرك ونوع الوقود</div>
                  <div className="font-bold text-slate-950 mt-0.5">
                    <span className="font-mono-tech">{report.bus.engine}</span> ·{' '}
                    {report.bus.fuelType === 'diesel' ? 'ديزل' : 'بترول'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">رقم الشاصي (VIN)</div>
                  <div className="font-bold font-mono-tech text-slate-950 mt-0.5 text-xs">
                    {report.kind === 'inspection' && report.vin ? report.vin : 'مسجل بملف المركبة'}
                  </div>
                </div>
              </div>
            </section>
          )}

          {report.kind === 'inspection' ? (
            <div className="space-y-5">
              {/* Inspection Summary Strip */}
              <section className="print-avoid-break grid grid-cols-3 gap-3 text-center">
                <div className="border border-slate-300 rounded-lg p-3 bg-white">
                  <div className="text-[11px] text-slate-500 font-semibold">إجمالي الأعطال المقروءة</div>
                  <div className="text-xl font-extrabold font-mono-tech text-slate-950 mt-0.5">
                    {report.dtcs.length}
                  </div>
                </div>
                <div className="border border-slate-300 rounded-lg p-3 bg-white">
                  <div className="text-[11px] text-slate-500 font-semibold">حالة التأكيد اليدوي</div>
                  <div className="text-sm font-extrabold text-slate-950 mt-1">
                    {report.manuallyVerified ? 'مؤكد من المهندس' : 'قيد المراجعة اليدوية'}
                  </div>
                </div>
                <div className="border border-slate-300 rounded-lg p-3 bg-white">
                  <div className="text-[11px] text-slate-500 font-semibold">التحليل المساعد</div>
                  <div className="text-sm font-extrabold text-slate-950 mt-1">
                    {report.aiUsed ? 'تم الاستعانة بالتحليل المساعد' : 'فحص قياسي مباشر'}
                  </div>
                </div>
              </section>

              {/* Live Data Snapshot (when included, e.g. Demo A4 report) */}
              {report.liveSummary && (
                <section className="print-avoid-break border border-slate-300 rounded-lg p-4 bg-slate-50 space-y-2">
                  <div className="text-xs font-extrabold text-slate-700">
                    ثانياً: ملخص القراءة الحية للمحرك وقت الفحص
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
                    {typeof report.liveSummary.coolantTempC === 'number' && (
                      <div className="bg-white border border-slate-200 rounded p-2">
                        <div className="text-slate-500">حرارة ماء المحرك</div>
                        <div className="font-mono-tech font-bold text-sm text-slate-950 mt-0.5">
                          {report.liveSummary.coolantTempC} °C
                        </div>
                      </div>
                    )}
                    {typeof report.liveSummary.railPressureMpa === 'number' && (
                      <div className="bg-white border border-slate-200 rounded p-2">
                        <div className="text-slate-500">ضغط مسطرة الوقود</div>
                        <div className="font-mono-tech font-bold text-sm text-slate-950 mt-0.5">
                          {report.liveSummary.railPressureMpa} MPa
                        </div>
                      </div>
                    )}
                    {typeof report.liveSummary.batteryVoltage === 'number' && (
                      <div className="bg-white border border-slate-200 rounded p-2">
                        <div className="text-slate-500">جهد البطارية</div>
                        <div className="font-mono-tech font-bold text-sm text-slate-950 mt-0.5">
                          {report.liveSummary.batteryVoltage} V
                        </div>
                      </div>
                    )}
                    {typeof report.liveSummary.rpm === 'number' && (
                      <div className="bg-white border border-slate-200 rounded p-2">
                        <div className="text-slate-500">سرعة دوران المحرك</div>
                        <div className="font-mono-tech font-bold text-sm text-slate-950 mt-0.5">
                          {report.liveSummary.rpm} RPM
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Customer Symptoms if provided */}
              {report.symptomsAr && report.symptomsAr.trim().length > 0 && (
                <section className="print-avoid-break border border-slate-300 rounded-lg p-3.5 bg-amber-50/60">
                  <div className="text-xs font-extrabold text-slate-800 mb-1">شكوى صاحب المركبة والأعراض الملاحظة:</div>
                  <p className="text-sm text-slate-900 leading-relaxed">{report.symptomsAr}</p>
                </section>
              )}

              {/* Detailed DTC Cards */}
              <section className="space-y-4">
                <h2 className="text-base font-extrabold text-slate-950 border-b-2 border-slate-300 pb-1.5">
                  تفاصيل أكواد الأعطال والإجراءات الهندسية ({report.dtcs.length})
                </h2>

                {report.dtcs.length === 0 ? (
                  <div className="border border-emerald-400 bg-emerald-50 rounded-lg p-4 text-sm text-emerald-900 font-bold">
                    لا توجد أي أكواد أعطال مسجلة في ذاكرة كمبيوتر المركبة وقت الفحص.
                  </div>
                ) : (
                  report.dtcs.map((item, idx) => {
                    const part = findPartForCode(item.code, vehicleMeta?.key || 'hiace', report.bus.fuelType);
                    const isManual = Boolean(item.manualCorrection);
                    const isVerified = isManual || item.entry?.verificationStatus === 'مؤكد';

                    return (
                      <article
                        key={`${item.code}-${idx}`}
                        className="dtc-print-card border border-slate-400 rounded-lg p-4 space-y-3 bg-white"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono-tech text-lg font-extrabold bg-slate-900 text-white px-2.5 py-0.5 rounded">
                              {item.code}
                            </span>
                            <span className="text-xs font-bold text-slate-700">
                              النظام: {item.entry?.system || 'نظام المحرك'} · الخطورة:{' '}
                              {item.entry?.severity || 'يتطلب فحص'}
                              {item.entry ? ` · نطاق الموديل: ${item.entry.modelYear} (${item.entry.engine})` : ''}
                            </span>
                          </div>
                          <span
                            className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded border ${
                              isVerified
                                ? 'bg-emerald-50 text-emerald-900 border-emerald-400'
                                : 'bg-amber-50 text-amber-900 border-amber-400'
                            }`}
                          >
                            {isManual
                              ? 'مصحح يدوياً من خبرة الورشة'
                              : item.entry?.verificationStatus === 'مؤكد'
                              ? 'كود مؤكد ومطابق للموديل'
                              : 'يحتاج تأكيداً يدوياً للموديل'}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-extrabold text-base text-slate-950">
                            {isManual
                              ? item.manualCorrection!.manualMeaningAr
                              : item.entry?.titleAr || 'كود غير مسجل في الدليل القياسي لهذا الموديل'}
                          </h3>
                          {item.entry && !isManual && (
                            <p className="text-sm text-slate-800 leading-relaxed mt-1">{item.entry.descriptionAr}</p>
                          )}
                        </div>

                        {/* Possible Causes & Recommended First Check */}
                        {item.entry && !isManual && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-1.5">
                              <div className="font-extrabold text-slate-900">الأسباب المحتملة مرتبة:</div>
                              <ol className="list-decimal list-inside space-y-1 text-slate-800 leading-relaxed">
                                {item.entry.possibleCausesAr.map((cause, cIdx) => (
                                  <li key={cIdx}>{cause}</li>
                                ))}
                              </ol>
                            </div>
                            <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-1.5">
                              <div className="font-extrabold text-slate-900">ما يجب فحصه أولاً قبل التغيير:</div>
                              <p className="text-slate-800 leading-relaxed font-semibold">
                                {item.entry.recommendedActionAr}
                              </p>
                            </div>
                          </div>
                        )}

                        {part && (
                          <div className="grid grid-cols-2 gap-3 pt-1">
                            <div className="border border-slate-200 rounded p-2 text-center bg-slate-50/50">
                              <img
                                src={part.faultyImage}
                                alt={`صورة ${part.nameAr} في حالة العطل`}
                                className="w-full h-28 object-contain mx-auto"
                              />
                              <div className="text-[11px] font-bold text-slate-900 mt-1">
                                {part.nameAr} (مثال حالة العطل)
                              </div>
                            </div>
                            <div className="border border-slate-200 rounded p-2 text-center bg-slate-50/50">
                              <img
                                src={part.locationImage}
                                alt={`مكان ${part.nameAr} في المحرك`}
                                className="w-full h-28 object-contain mx-auto"
                              />
                              <div className="text-[11px] font-bold text-slate-900 mt-1">{part.locationCaptionAr}</div>
                            </div>
                          </div>
                        )}

                        <p className="text-[11px] font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-3 py-2 rounded">
                          تنبيه مهني للزبون: الكود يشير إلى احتمال خلل في الدائرة أو القطعة المذكورة؛ يلزم فحص الأفياش
                          والأسلاك والضغط عملياً قبل استبدال أي قطعة.
                        </p>
                      </article>
                    );
                  })
                )}
              </section>

              {/* Final Repair Summary & Recommendations */}
              <section className="print-avoid-break border border-slate-400 rounded-lg p-4 bg-slate-50 space-y-1.5">
                <h3 className="font-extrabold text-sm text-slate-950">خلاصة المهندس وما تم إصلاحه / التوصيات</h3>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {report.fixedSummaryAr ||
                    'تم قراءة الكمبيوتر وتوثيق الأكواد والبيانات؛ ينصح بإتمام الفحص الكهربائي والميكانيكي للأسلاك والأفياش وفق الترتيب الموضح أعلاه قبل تغيير أي قطعة.'}
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Performance Summary Cards */}
              <section className="print-avoid-break grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="border border-slate-300 rounded-lg p-3 bg-slate-50">
                  <div className="text-xs text-slate-600 font-semibold">عدد الفحوصات</div>
                  <div className="text-2xl font-extrabold font-mono-tech text-slate-950 mt-1">
                    {report.totalInspections}
                  </div>
                </div>
                <div className="border border-slate-300 rounded-lg p-3 bg-slate-50">
                  <div className="text-xs text-slate-600 font-semibold">أعطال رجعت</div>
                  <div className="text-2xl font-extrabold font-mono-tech text-slate-950 mt-1">
                    {report.returnedCount} من {report.repairs.length}
                  </div>
                </div>
                <div className="border border-slate-300 rounded-lg p-3 bg-slate-50">
                  <div className="text-xs text-slate-600 font-semibold">نسبة نجاح الإصلاحات</div>
                  <div className="text-2xl font-extrabold font-mono-tech text-emerald-800 mt-1">
                    {report.successRatePercent}%
                  </div>
                </div>
                <div className="border border-slate-300 rounded-lg p-3 bg-slate-50">
                  <div className="text-xs text-slate-600 font-semibold">إجمالي الإصلاحات</div>
                  <div className="text-2xl font-extrabold font-mono-tech text-amber-800 mt-1">
                    {report.repairs.length}
                  </div>
                </div>
              </section>

              {typeof report.monthlyInjectors === 'number' && (
                <section className="print-avoid-break grid grid-cols-2 gap-4 text-sm border border-slate-300 rounded-lg p-3.5 bg-white">
                  <div>
                    بخاخات مبرمجة هذا الشهر:{' '}
                    <strong className="font-mono-tech text-slate-950">{report.monthlyInjectors}</strong>
                  </div>
                  <div>
                    دبات شكمان منظفة:{' '}
                    <strong className="font-mono-tech text-slate-950">{report.monthlyDpfCleaned || 0}</strong>
                  </div>
                </section>
              )}

              {/* Repairs Table */}
              <section className="space-y-2">
                <h3 className="font-extrabold text-base text-slate-950 border-b border-slate-300 pb-1.5">
                  سجل الإصلاحات التفصيلي ({report.repairs.length})
                </h3>
                {report.repairs.length === 0 ? (
                  <div className="border border-slate-300 rounded-lg p-4 text-sm text-slate-700 bg-slate-50">
                    لا توجد سجلات إصلاح مضافة في هذه الفترة حتى الآن.
                  </div>
                ) : (
                  <table className="w-full text-xs sm:text-sm border-collapse border border-slate-400">
                    <thead>
                      <tr className="bg-slate-200 text-slate-950">
                        <th className="border border-slate-400 p-2 text-right font-bold">التاريخ</th>
                        <th className="border border-slate-400 p-2 text-right font-bold">الكود</th>
                        <th className="border border-slate-400 p-2 text-right font-bold">القطعة</th>
                        <th className="border border-slate-400 p-2 text-right font-bold">ما تم إصلاحه</th>
                        <th className="border border-slate-400 p-2 text-right font-bold">الحالة</th>
                        <th className="border border-slate-400 p-2 text-right font-bold">التكلفة (ر.ي)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.repairs.map((r) => (
                        <tr key={r.id}>
                          <td className="border border-slate-300 p-2 font-mono-tech text-xs">
                            {new Date(r.recordedAt).toLocaleDateString('ar-YE')}
                          </td>
                          <td className="border border-slate-300 p-2 font-mono-tech font-bold">{r.dtcCode}</td>
                          <td className="border border-slate-300 p-2 font-semibold">{r.partNameAr || '—'}</td>
                          <td className="border border-slate-300 p-2">{r.repairDescAr}</td>
                          <td className="border border-slate-300 p-2 font-semibold">
                            {r.returnedFault ? 'رجع العطل' : 'ناجح لم يرجع'}
                          </td>
                          <td className="border border-slate-300 p-2 font-mono-tech font-bold">
                            {r.costYemeni.toLocaleString('en-US')}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-slate-100 font-extrabold">
                        <td colSpan={5} className="border border-slate-400 p-2 text-left">
                          إجمالي تكلفة الإصلاحات المسجلة:
                        </td>
                        <td className="border border-slate-400 p-2 font-mono-tech">
                          {report.totalCostYemeni.toLocaleString('en-US')} ر.ي
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </section>
            </div>
          )}

          {/* Formal A4 Signature & Stamp Footer */}
          <footer className="print-avoid-break border-t-2 border-slate-300 pt-4 mt-4 grid grid-cols-2 gap-6 text-xs text-slate-700">
            <div className="border border-dashed border-slate-400 rounded-lg p-3 min-h-[72px] flex flex-col justify-between">
              <div className="font-bold text-slate-900">اعتماد المهندس / ختم الورشة:</div>
              <div className="text-slate-600">
                {report.engineerName} — {report.workshopName}
              </div>
            </div>
            <div className="border border-dashed border-slate-400 rounded-lg p-3 min-h-[72px] flex flex-col justify-between">
              <div className="font-bold text-slate-900">توقيع صاحب المركبة بالعلم والاستلام:</div>
              <div className="text-slate-500">الاسم: {report.bus?.ownerName || '........................'}</div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
