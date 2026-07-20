import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Lazy initialization of GoogleGenAI
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is missing. Please add it via Settings > Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: AI Diagnostics
  app.post('/api/diagnose', async (req, res) => {
    try {
      const { symptom } = req.body;
      if (!symptom || typeof symptom !== 'string' || symptom.trim() === '') {
        return res.status(400).json({ error: 'شرح خرابی الزامی است.' });
      }

      // Check for API key first
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'کلید وب سرویس هوش مصنوعی (GEMINI_API_KEY) در سرور پیکربندی نشده است. لطفا در بخش تنظیمات وارد کنید.'
        });
      }

      const ai = getGenAI();

      const prompt = `شما یک کارشناس ارشد و مهندس فنی ارشد آسانسور با ۲۰ سال سابقه کار با انواع آسانسورهای لوکس، کششی گیرلس، روم‌لس (MRL)، هیدرولیک و کارگاهی هستید.
شرح خرابی یا سندروم گزارش شده توسط کاربر به این شرح است:
"${symptom}"

لطفا این خرابی را تحلیل کنید و یک خروجی در قالب ساختار JSON فارسی معتبر تولید کنید که دقیقاً شامل فیلدهای زیر باشد:
1. symptom: شرح خلاصه خرابی (string)
2. code: یک کد خطای استاندارد و حرفه‌ای شبیه به کدهای خطای آسانسور، مثلا ERR-F104 یا ERR-D201 یا ERR-M305 (string)
3. probability: آرایه‌ای از علل احتمالی به همراه درصد احتمال وقوع (جمعاً ۳ مورد). هر مورد شامل: name (نام علت احتمالی به فارسی) و pct (درصد عددی بین ۱ تا ۱۰۰)
4. risk: درجه ریسک امنیتی آسانسور که باید فقط یکی از این مقادیر باشد: 'low' یا 'medium' یا 'high' یا 'critical'
5. riskLabel: برچسب توصیفی فارسی ریسک همراه با توصیه زمانی فوری (مثلا: "بحرانی - توقف آسانسور و حبس احتمالی مسافر" یا "بالا - خطر آسیب شدید به ریل‌ها")
6. suggestedParts: آرایه‌ای از ۲ تا ۳ قطعه مصرفی مورد نیاز آسانسور برای تعویض یا تعمیر به زبان فارسی (مثلا: ["کفشک کابین آسانسور T9", "روغن ریل ۱ لیتری بهران"])
7. steps: آرایه‌ای از ۴ گام عملی و دستورالعمل فنی گام‌به‌گام به زبان فارسی برای تکنسین جهت بررسی و رفع این مشکل در محل (SOP Protocol).

پاسخ را دقیقاً در قالب فرمت JSON برگردانید. هیچ متن یا کاراکتر اضافی قبل یا بعد از آبجکت JSON نباید وجود داشته باشد.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              symptom: { type: Type.STRING },
              code: { type: Type.STRING },
              probability: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    pct: { type: Type.INTEGER }
                  },
                  required: ['name', 'pct']
                }
              },
              risk: { 
                type: Type.STRING,
                description: 'Must be low, medium, high, or critical'
              },
              riskLabel: { type: Type.STRING },
              suggestedParts: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ['symptom', 'code', 'probability', 'risk', 'riskLabel', 'suggestedParts', 'steps']
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error('No response from Gemini API');
      }

      const diagnosticResult = JSON.parse(responseText.trim());
      res.json(diagnosticResult);

    } catch (error: any) {
      console.error('API Error:', error);
      res.status(500).json({ 
        error: 'خطا در تحلیل عیب‌یابی هوشمند آسانسور. لطفاً دوباره تلاش کنید.',
        details: error.message 
      });
    }
  });

  // Vite Integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
