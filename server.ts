import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  ADMIN_WHATSAPP_NUMBER,
  activateAnnualCode,
  adminUpdateLicenseAction,
  checkLicenseStatus,
  claimInitialAdminPasscode,
  generateActivationCodeForCustomer,
  isAdminConfigured,
  isValidFingerprint,
  issueAdminBearerToken,
  listAllLicensesForAdmin,
  startOrResumeTrial,
  verifyAdminBearerToken,
  verifyAdminPasscode,
} from './serverLicenseStore.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json({ limit: '1mb' }));

app.use((req, res, next) => {
  const origin = req.headers.origin;
  const allowedOrigins = new Set(
    [
      'https://hiace-doctor.web.app',
      'https://hiace-doctor.firebaseapp.com',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      process.env.APP_URL || '',
    ]
      .map((u) => u.replace(/\/+$/, ''))
      .filter(Boolean)
  );
  res.setHeader('Vary', 'Origin');
  if (origin && allowedOrigins.has(origin.replace(/\/+$/, ''))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  }
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'hiace-doctor-api',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    adminConfigured: isAdminConfigured(),
    timestamp: new Date().toISOString(),
    uptimeSec: Math.round(process.uptime()),
  });
});

// === License & 15-Day Anti-Reset Trial Endpoints ===
app.post('/api/license/status', (req, res) => {
  const { deviceFingerprint, phone } = req.body || {};
  if (!isValidFingerprint(deviceFingerprint)) {
    res.status(400).json({ error: 'INVALID_FINGERPRINT', messageAr: 'بصمة الجهاز غير صالحة' });
    return;
  }
  const cleanPhone = typeof phone === 'string' ? phone : undefined;
  res.json(checkLicenseStatus(deviceFingerprint.trim(), cleanPhone));
});

app.post('/api/license/start-trial', (req, res) => {
  const { ownerName, phone, deviceFingerprint } = req.body || {};
  if (typeof ownerName !== 'string' || typeof phone !== 'string' || !isValidFingerprint(deviceFingerprint)) {
    res.status(400).json({ error: 'INVALID_INPUT', messageAr: 'أدخل اسم صاحب الورشة ورقم التلفون بشكل صحيح' });
    return;
  }
  const result = startOrResumeTrial(ownerName, phone, deviceFingerprint.trim());
  if (!result.ok) {
    res.status(400).json({ error: 'TRIAL_FAILED', messageAr: result.error });
    return;
  }
  res.json(result.license);
});

app.post('/api/license/activate', (req, res) => {
  const { ownerName, phone, deviceFingerprint, activationCode } = req.body || {};
  if (
    typeof ownerName !== 'string' ||
    typeof phone !== 'string' ||
    typeof activationCode !== 'string' ||
    !isValidFingerprint(deviceFingerprint)
  ) {
    res.status(400).json({ error: 'INVALID_INPUT', messageAr: 'أدخل الاسم ورقم التلفون وكود التفعيل بشكل صحيح' });
    return;
  }
  const result = activateAnnualCode(ownerName, phone, deviceFingerprint.trim(), activationCode);
  if (!result.ok) {
    res.status(400).json({ error: 'INVALID_CODE', messageAr: result.error });
    return;
  }
  res.json(result.license);
});

// === Developer Admin Panel Endpoints ===
app.get('/api/admin/status', (req, res) => {
  res.json({
    configured: isAdminConfigured(),
    authenticated: verifyAdminBearerToken(req.headers.authorization),
    adminWhatsapp: ADMIN_WHATSAPP_NUMBER,
  });
});

app.post('/api/admin/claim', (req, res) => {
  const { passcode } = req.body || {};
  if (typeof passcode !== 'string') {
    res.status(400).json({ error: 'INVALID_PASSCODE', messageAr: 'أدخل كلمة المرور' });
    return;
  }
  const claimed = claimInitialAdminPasscode(passcode);
  if (!claimed.ok) {
    res.status(400).json({ error: 'CLAIM_REJECTED', messageAr: claimed.error });
    return;
  }
  const token = issueAdminBearerToken();
  res.json({ ok: true, token });
});

app.post('/api/admin/login', (req, res) => {
  const { passcode } = req.body || {};
  if (typeof passcode !== 'string' || !verifyAdminPasscode(passcode)) {
    res.status(401).json({ error: 'UNAUTHORIZED', messageAr: 'كلمة مرور الأدمن غير صحيحة' });
    return;
  }
  const token = issueAdminBearerToken();
  res.json({ ok: true, token });
});

app.get('/api/admin/licenses', (req, res) => {
  if (!verifyAdminBearerToken(req.headers.authorization)) {
    res.status(401).json({ error: 'UNAUTHORIZED', messageAr: 'يلزم تسجيل دخول الأدمن' });
    return;
  }
  res.json(listAllLicensesForAdmin());
});

app.post('/api/admin/generate-code', (req, res) => {
  if (!verifyAdminBearerToken(req.headers.authorization)) {
    res.status(401).json({ error: 'UNAUTHORIZED', messageAr: 'يلزم تسجيل دخول الأدمن' });
    return;
  }
  const { phone, durationDays, note } = req.body || {};
  if (typeof phone !== 'string') {
    res.status(400).json({ error: 'INVALID_PHONE', messageAr: 'رقم التلفون مطلوب' });
    return;
  }
  const result = generateActivationCodeForCustomer(
    phone,
    typeof durationDays === 'number' ? durationDays : 365,
    typeof note === 'string' ? note : undefined
  );
  if (!result.ok) {
    res.status(400).json({ error: 'GENERATE_FAILED', messageAr: result.error });
    return;
  }
  res.json(result);
});

app.post('/api/admin/update-license', (req, res) => {
  if (!verifyAdminBearerToken(req.headers.authorization)) {
    res.status(401).json({ error: 'UNAUTHORIZED', messageAr: 'يلزم تسجيل دخول الأدمن' });
    return;
  }
  const { recordId, action } = req.body || {};
  if (typeof recordId !== 'string' || (action !== 'expire_now' && action !== 'grant_year')) {
    res.status(400).json({ error: 'INVALID_INPUT', messageAr: 'بيانات غير صالحة' });
    return;
  }
  const result = adminUpdateLicenseAction(recordId, action);
  if (!result.ok) {
    res.status(404).json({ error: 'NOT_FOUND', messageAr: result.error });
    return;
  }
  res.json({ ok: true });
});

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
- اكتب بالعربي الفصيح البسيط بلهجة يمنية مفهومة (باص، سيارة، ورشة، طبلون، بلاكات، تواير، شكمان، ديزل، بترول، المفتاح).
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

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'NOT_FOUND', messageAr: 'المسار غير موجود' });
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
    const indexHtml = path.join(distDir, 'index.html');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
    }
    app.get('*', (_req, res) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
        return;
      }
      res.json({ ok: true, service: 'hiace-doctor-api', message: 'API server is running' });
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`hiace-doctor server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
