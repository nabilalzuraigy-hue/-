import React from 'react';
import { Printer, X, MessageCircle } from 'lucide-react';
import { Bus, DtcEntry, ManualCorrection, RepairRecord } from '../types/hiace';
import { findPartForCode } from '../data/partsImages';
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
  totalSavingsYemeni: number;
  monthlyInjectors?: number;
  monthlyDpfCleaned?: number;
}

export type PrintReportData = PrintInspectionReportData | PrintPerformanceReportData;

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

  const vehicleMeta = report.bus ? resolveBusBrandAndModel(report.bus) : null;
  const vehicleFullLabel = report.bus && vehicleMeta
    ? `${vehicleMeta.brandAr} ${vehicleMeta.modelAr} ${report.bus.modelYear} (${report.bus.engine})`
    : 'المركبة';

  const buildWhatsAppSummary = (): string => {
    if (report.kind === 'inspection') {
      const codesText = report.dtcs.length
        ? report.dtcs.map((d) => `${d.code}: ${d.manualCorrection?.manualMeaningAr || d.entry?.titleAr || 'كود مسجل يدوياً'}`).join('\n')
        : 'لا توجد أعطال مسجلة';
      return `تقرير فحص دكتور هايس\nالورشة: ${report.workshopName}\nالزبون: ${report.bus.ownerName}\nرقم اللوحة: ${report.bus.plateNumber}\nالمركبة: ${vehicleFullLabel} - ${report.bus.modelName}\nالأعطال:\n${codesText}\n${report.fixedSummaryAr ? `ما تم إصلاحه: ${report.fixedSummaryAr}\n` : ''}تنبيه: الكود يشير إلى احتمال خلل في القطعة المذكورة، يلزم فحص فيش وأسلاك القطعة قبل التغيير.`;
    }
    return `تقرير أداء الإصلاحات - دكتور هايس\nالورشة: ${report.workshopName}\n${report.bus ? `المركبة: ${vehicleFullLabel} · ${report.bus.plateNumber} (${report.bus.ownerName})\n` : ''}عدد الفحوصات: ${report.totalInspections}\nنسبة نجاح الإصلاحات: ${report.successRatePercent}%\nإجمالي التوفير عن سعر الوكالة: ${report.totalSavingsYemeni.toLocaleString()} ريال`;
  };

  const targetPhone = report.kind === 'inspection' ? report.bus.phone : report.bus?.phone || '';
  const waHref = buildWhatsAppHref(targetPhone, buildWhatsAppSummary());

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4 print:p-0 print:bg-white">
      <div className="bg-white text-slate-900 rounded-xl max-w-4xl w-full shadow-2xl overflow-hidden print-only-container my-6 print:my-0" dir="rtl">
        {/* Top Action Bar (hidden on print) */}
        <div className="no-print bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-700">
          <span className="font-bold text-base">معاينة تقرير PDF - دكتور هايس</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              طباعة / حفظ PDF
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-500 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              إرسال واتساب
            </a>
            <button
              onClick={onClose}
              className="p-2.5 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Sheet */}
        <div className="p-8 space-y-6 text-slate-900">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-800 pb-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-950">دكتور هايس — تقرير فحص هندسي</h1>
              <p className="text-sm font-semibold text-slate-700 mt-1">
                {report.workshopName} · المهندس: {report.engineerName}
              </p>
            </div>
            <div className="text-left text-xs text-slate-600 space-y-1">
              <div>تاريخ التقرير: {formattedDate}</div>
              <div>
                {report.bus && vehicleMeta
                  ? `المركبة: ${vehicleMeta.brandAr} ${vehicleMeta.modelAr} (${report.bus.modelYear})`
                  : 'فحص هايس، هيلوكس، كورولا، لاندكروزر، كيا، هيونداي'}
              </div>
            </div>
          </div>

          {report.bus && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm">
              <div>
                <div className="text-slate-500 text-xs">اسم صاحب المركبة</div>
                <div className="font-bold">{report.bus.ownerName}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">رقم اللوحة</div>
                <div className="font-bold font-mono-tech">{report.bus.plateNumber}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">رقم التلفون</div>
                <div className="font-bold font-mono-tech">{report.bus.phone}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">نوع السيارة والموديل</div>
                <div className="font-bold">
                  {vehicleMeta?.brandAr} {vehicleMeta?.modelAr} · {report.bus.modelName} ({report.bus.modelYear})
                </div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">نوع المحرك والوقود</div>
                <div className="font-bold">
                  {report.bus.engine} · {report.bus.fuelType === 'diesel' ? 'ديزل' : 'بترول'}
                </div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">العداد الحالي</div>
                <div className="font-bold font-mono-tech">{report.bus.currentMileage.toLocaleString()} كم</div>
              </div>
            </div>
          )}

          {report.kind === 'inspection' ? (
            <div className="space-y-6">
              {report.aiUsed && (
                <div className="border border-slate-300 bg-slate-50 rounded-lg p-3 text-sm font-semibold text-slate-800">
                  تم الاستعانة بتحليل ذكاء مساعد، وتم تأكيده بفحص يدوي من المهندس.
                </div>
              )}

              <div className="space-y-4">
                <h2 className="text-lg font-bold border-b border-slate-200 pb-2">
                  الأعطال المسجلة ({report.dtcs.length})
                </h2>

                {report.dtcs.length === 0 ? (
                  <p className="text-sm text-emerald-700 font-semibold">لا توجد أي أعطال مسجلة في ذاكرة الكمبيوتر.</p>
                ) : (
                  report.dtcs.map((item) => {
                    const part = findPartForCode(item.code, vehicleMeta?.key || 'hiace', report.bus.fuelType);
                    const isManual = Boolean(item.manualCorrection);
                    return (
                      <div key={item.code} className="border border-slate-300 rounded-lg p-4 space-y-3 break-inside-avoid">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono-tech text-lg font-bold text-slate-950">{item.code}</span>
                          <span className="text-xs font-semibold text-slate-600">
                            {item.entry?.system || 'نظام الباص'} · {item.entry?.severity || 'يتطلب فحص'}
                          </span>
                        </div>

                        <p className="font-bold text-base">
                          {isManual
                            ? item.manualCorrection!.manualMeaningAr
                            : item.entry?.titleAr || 'كود غير مسجل لموديل باصك'}
                        </p>

                        {item.entry && !isManual && (
                          <p className="text-sm text-slate-700">{item.entry.descriptionAr}</p>
                        )}

                        <p className="text-xs font-semibold text-slate-700 bg-slate-100 p-2 rounded">
                          {isManual
                            ? 'تم تأكيد هذا التشخيص يدوياً من قبل المهندس لموديل هذا الباص.'
                            : 'هذا تشخيص عام، يلزم التأكد من مطابقته لموديل الباص.'}
                        </p>

                        <p className="text-xs text-slate-700">
                          حماية الزبون: الكود يشير إلى احتمال خلل في القطعة المذكورة، يلزم فحص فيش وأسلاك القطعة قبل التغيير.
                        </p>

                        {part && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                            <div className="border border-slate-200 rounded p-2 text-center">
                              <img
                                src={part.faultyImage}
                                alt={`صورة ${part.nameAr} خربانة`}
                                className="w-full h-36 object-contain mx-auto"
                              />
                              <div className="text-xs font-bold mt-1">{part.nameAr} (حالة العطل)</div>
                              <div className="text-[11px] text-slate-500">{part.disclaimerAr}</div>
                            </div>
                            <div className="border border-slate-200 rounded p-2 text-center">
                              <img
                                src={part.locationImage}
                                alt={`مكان ${part.nameAr} في المحرك`}
                                className="w-full h-36 object-contain mx-auto"
                              />
                              <div className="text-xs font-bold mt-1">{part.locationCaptionAr}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="border border-slate-300 rounded-lg p-4">
                <h3 className="font-bold text-sm mb-1">ما تم إصلاحه وملاحظات المهندس</h3>
                <p className="text-sm text-slate-800">
                  {report.fixedSummaryAr || 'تم الفحص والاطلاع على البيانات؛ ينصح بإتمام الفحص اليدوي للأسلاك والأفياش قبل تغيير أي قطعة.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="text-xs text-slate-500">عدد الفحوصات</div>
                  <div className="text-2xl font-bold font-mono-tech">{report.totalInspections}</div>
                </div>
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="text-xs text-slate-500">أعطال رجعت</div>
                  <div className="text-2xl font-bold font-mono-tech">
                    {report.returnedCount} من {report.repairs.length}
                  </div>
                </div>
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="text-xs text-slate-500">نسبة نجاح الإصلاحات</div>
                  <div className="text-2xl font-bold font-mono-tech text-emerald-700">{report.successRatePercent}%</div>
                </div>
                <div className="border border-slate-200 rounded-lg p-3">
                  <div className="text-xs text-slate-500">توفير الزبون عن الوكالة (40%)</div>
                  <div className="text-2xl font-bold font-mono-tech text-amber-700">
                    {report.totalSavingsYemeni.toLocaleString()} ريال
                  </div>
                </div>
              </div>

              {typeof report.monthlyInjectors === 'number' && (
                <div className="grid grid-cols-2 gap-4 text-sm border border-slate-200 rounded-lg p-4">
                  <div>بخاخات مبرمجة هذا الشهر: <strong className="font-mono-tech">{report.monthlyInjectors}</strong></div>
                  <div>دبات شكمان منظفة: <strong className="font-mono-tech">{report.monthlyDpfCleaned || 0}</strong></div>
                </div>
              )}

              <div>
                <h3 className="font-bold text-base mb-2">سجل الإصلاحات التفصيلي</h3>
                <table className="w-full text-sm border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 p-2 text-right">التاريخ</th>
                      <th className="border border-slate-300 p-2 text-right">العطل / الكود</th>
                      <th className="border border-slate-300 p-2 text-right">ما تم إصلاحه</th>
                      <th className="border border-slate-300 p-2 text-right">الحالة</th>
                      <th className="border border-slate-300 p-2 text-right">التكلفة</th>
                      <th className="border border-slate-300 p-2 text-right">التوفير</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.repairs.map((r) => (
                      <tr key={r.id}>
                        <td className="border border-slate-300 p-2 font-mono-tech text-xs">
                          {new Date(r.recordedAt).toLocaleDateString('ar-YE')}
                        </td>
                        <td className="border border-slate-300 p-2 font-mono-tech">{r.dtcCode}</td>
                        <td className="border border-slate-300 p-2">{r.repairDescAr}</td>
                        <td className="border border-slate-300 p-2">{r.returnedFault ? 'رجع العطل' : 'ناجح لم يرجع'}</td>
                        <td className="border border-slate-300 p-2 font-mono-tech">{r.costYemeni.toLocaleString()}</td>
                        <td className="border border-slate-300 p-2 font-mono-tech">{r.savingsYemeni.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
