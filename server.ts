import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();
app.use(express.json({ limit: '1mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

app.post('/api/ai/diagnose', async (req, res) => {
  try {
    const {
      brand,
      model,
      brandAr,
      modelAr,
      modelYear,
      engine,
      fuelType,
      dtcs,
      liveData,
      manualCorrections,
      repairHistory,
      symptomsAr,
    } = req.body || {};

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'AI_UNAVAILABLE',
        messageAr: 'خدمة الذكاء غير مفعلة حالياً، استخدم التشخيص اليدوي.',
      });
      return;
    }

    const vehicleTitle = `${brandAr || brand || 'تويوتا'} ${modelAr || model || 'هايس'}`;

    const systemInstruction = `أنت خبير ميكانيكي وكهربائي متخصص في ورش اليمن لفحص سيارات تويوتا (هايس، هيلوكس، كورولا، لاندكروزر) وكيا وهيونداي (بترول وديزل و GDI).
القواعد اللغوية الإجبارية:
- اكتب بالعربي الفصيح البسيط بلهجة يمنية مفهومة (باص، سيارة، ورشة، طبلون، بواجي، تواير، شكمان، ديزل، بترول، المفتاح).
- ممنوع استخدام الكلمات: متسكرة، دبة البيئة، سويتش، كفرات، يتلخبط. استخدم بدلاً عنها: مقفلة/مغلقة، دبة الشكمان، المفتاح، التواير، يخرب/يتعطل.
- لا تعطي تشخيصاً واحداً مؤكداً 100%. أعطِ 3 احتمالات مرتبة من الأكثر احتمالاً للأقل، مع نسبة مئوية لكل احتمال (مجموعها 100%)، ومع ما يجب فحصه أولاً (الفيش، الأسلاك، الفلتر، الضغط) قبل تغيير أي قطعة.
- لا تطلب أو تذكر أي بيانات شخصية للزبون.`;

    const promptPayload = {
      vehicle: {
        brand: brand || 'Toyota',
        model: model || 'Hiace',
        modelYear: modelYear || 'غير محدد',
        engine: engine || 'غير محدد',
        fuelType: fuelType === 'petrol' ? 'بترول' : 'ديزل',
      },
      dtcs: Array.isArray(dtcs) ? dtcs.slice(0, 20) : [],
      liveData: liveData || {},
      previousManualCorrections: Array.isArray(manualCorrections) ? manualCorrections.slice(0, 10) : [],
      previousRepairsOnThisVehicle: Array.isArray(repairHistory) ? repairHistory.slice(0, 10) : [],
      customerSymptoms: typeof symptomsAr === 'string' ? symptomsAr.slice(0, 400) : 'لم تذكر أعراض إضافية',
    };

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `حلل هذه الأعطال والبيانات الحية مع بعض لمركبة ${vehicleTitle} (${modelYear || ''} - ${engine || ''}) وأعطني 3 احتمالات مرتبة من الأكثر للأقل:\n${JSON.stringify(promptPayload, null, 2)}`,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            possibilities: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  probabilityPercent: { type: 'number', description: 'Percentage probability 0-100' },
                  titleAr: { type: 'string', description: 'Short cause title in Yemeni Arabic' },
                  firstCheckAr: { type: 'string', description: 'What to inspect first before replacing any part' },
                },
                required: ['probabilityPercent', 'titleAr', 'firstCheckAr'],
              },
            },
          },
          required: ['possibilities'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(rawText);
    const possibilities = Array.isArray(parsed.possibilities) ? parsed.possibilities.slice(0, 3) : [];

    res.json({
      possibilities,
      warningAr: 'هذا تحليل ذكاء مساعد، وليس تشخيص مؤكد، أكده بفحص يدوي قبل إخبار الزبون',
    });
  } catch (err) {
    console.error('AI diagnose error:', err);
    res.status(500).json({
      error: 'AI_FAILED',
      messageAr: 'تعذر إكمال تحليل الذكاء حالياً، استخدم التشخيص اليدوي.',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`hiace-doctor server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
