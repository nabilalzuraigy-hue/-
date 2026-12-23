import { AiDiagnosisResponse, Bus, LiveData, ManualCorrection, RepairRecord } from '../types/hiace';
import { resolveBusBrandAndModel } from '../data/vehicleCatalog';

export interface AiDiagnoseRequest {
  bus: Bus;
  dtcs: string[];
  liveData: Partial<LiveData>;
  manualCorrections: ManualCorrection[];
  repairHistory: RepairRecord[];
  symptomsAr: string;
}

/**
 * Calls server-side Gemini diagnostic endpoint.
 * Note: Never sends customer PII (name or phone).
 */
export async function askAiDifficultDiagnosis(req: AiDiagnoseRequest): Promise<AiDiagnosisResponse> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('الذكاء يحتاج إنترنت، الآن استخدم التشخيص اليدوي');
  }

  const meta = resolveBusBrandAndModel(req.bus);
  const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

  try {
    const response = await fetch(`${apiBase}/api/ai/diagnose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brand: meta.brand,
        model: meta.model,
        brandAr: meta.brandAr,
        modelAr: meta.modelAr,
        modelYear: req.bus.modelYear,
        engine: req.bus.engine,
        fuelType: req.bus.fuelType,
        dtcs: req.dtcs,
        liveData: {
          coolantTempC: req.liveData.coolantTempC,
          rpm: req.liveData.rpm,
          railPressureMpa: req.liveData.railPressureMpa,
          batteryVoltage: req.liveData.batteryVoltage,
        },
        manualCorrections: req.manualCorrections.map((m) => ({
          code: m.code,
          meaning: m.manualMeaningAr,
        })),
        repairHistory: req.repairHistory.map((r) => ({
          dtcCode: r.dtcCode,
          repairDesc: r.repairDescAr,
          returnedFault: r.returnedFault,
        })),
        symptomsAr: req.symptomsAr,
      }),
    });

    const isJson = response.headers.get('content-type')?.includes('application/json');
    if (!isJson) {
      throw new Error('التحليل بالذكاء غير متوفر في الخطة المجانية (يحتاج خادماً خلفياً). استخدم التشخيص اليدوي الكامل المتاح مجاناً.');
    }

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.messageAr || 'الذكاء يحتاج إنترنت، الآن استخدم التشخيص اليدوي');
    }

    return (await response.json()) as AiDiagnosisResponse;
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error('الذكاء يحتاج إنترنت، الآن استخدم التشخيص اليدوي');
    }
    throw err;
  }
}
