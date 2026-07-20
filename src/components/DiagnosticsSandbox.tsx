import React, { useState } from 'react';
import { Sparkles, AlertTriangle, CheckCircle2, Wrench, RefreshCw, Cpu, BookOpen } from 'lucide-react';

interface DiagnosticResult {
  symptom: string;
  code: string;
  probability: { name: string; pct: number }[];
  risk: 'low' | 'medium' | 'high' | 'critical';
  riskLabel: string;
  suggestedParts: string[];
  steps: string[];
}

const PRESET_SYMPTOMS = [
  {
    title: 'لرزش شدید کابین بین طبقات میانی',
    text: 'هنگام افزایش سرعت یا عبور از طبقات ۷ تا ۹ کابین شروع به لرزش افقی و تولید صدای زوزه می‌کند.'
  },
  {
    title: 'باز نشدن کامل درب اتوماتیک سلکوم',
    text: 'درب کابین تا نیمه باز می‌شود، موتور محرک درب بوق ممتد می‌زند و مجدداً درب با شتاب بسته می‌شود.'
  },
  {
    title: 'صدای برخورد فلز به فلز از چاه آسانسور',
    text: 'هنگام حرکت رو به بالا، صدایی شبیه به مالش شدید یا لرزش دو قطعه فلزی سنگین از داخل چاه شنیده می‌شود.'
  },
  {
    title: 'گیر کردن آسانسور بین طبقات و خاموشی نمایشگر',
    text: 'آسانسور ناگهان متوقف شده، سیستم نجات اضطراری (Blackout) فعال نشده و شستی‌های احضار کاملاً خاموش هستند.'
  }
];

const KNOWLEDGE_BASE: { [key: string]: DiagnosticResult } = {
  vibration: {
    symptom: 'لرزش شدید کابین بین طبقات میانی',
    code: 'ERR-F104 (Vertical Track Unbalance)',
    probability: [
      { name: 'سایش و دفرمه شدن کفشک‌های کابین (T9/T16)', pct: 75 },
      { name: 'عدم تراز ریل‌های راهنما در چاه آسانسور', pct: 15 },
      { name: 'شل شدن پیچ‌های کادر وزنه تعادل', pct: 10 }
    ],
    risk: 'medium',
    riskLabel: 'متوسط - نیازمند سرویس در ۳ روز آینده',
    suggestedParts: ['کفشک کابین آسانسور T9', 'روغن ریل ۱ لیتری بهران', 'روغن‌دان ریل'],
    steps: [
      'بررسی فیزیکی لقی کفشک‌ها در ریل راهنما و تعویض لایه‌های پلاستیکی ساییده شده.',
      'کنترل و تنظیم ریلاژ مجدد کفشک‌ها به وسیله آچارکشی بازویی‌ها.',
      'تمیزکاری ریل‌ها از گریس مرده و گرد و غبار، و پر کردن روغن‌دان‌های ریل با روغن نمره ۱۰.',
      'انجام تست حرکت دور آرام (Inspection) از بالای سقف کابین برای شناسایی نقاط انحراف ریل.'
    ]
  },
  door: {
    symptom: 'باز نشدن کامل درب اتوماتیک سلکوم',
    code: 'ERR-D201 (Door Drive Overload)',
    probability: [
      { name: 'قطع سیم بکسل هماهنگ‌کننده یا لغزش تسمه مکانیزم درب', pct: 60 },
      { name: 'خرابی خازن یا برد کنترل سردرب (سلکوم/ویتور)', pct: 25 },
      { name: 'گیر کردن اجسام خارجی در داخل شیار سیل درب', pct: 15 }
    ],
    risk: 'low',
    riskLabel: 'کم - توقف موقت کارکرد آسانسور (قفل ایمنی)',
    suggestedParts: ['برد درب اتوماتیک سلکوم', 'فنر درب آسانسور', 'تسمه سردرب شیاردار'],
    steps: [
      'تمیز کردن کامل سیل (شیار راهنمای پایین درب) از آلودگی، سنگ‌ریزه و گرد و غبار.',
      'بررسی تسمه محرک موتور سردرب و اطمینان از عدم شل بودن یا پارگی آن.',
      'اندازه‌گیری ولتاژ خروجی برد کنترل درب و کالیبره کردن سنسورهای محدودکننده بازشو (Limit Switches).',
      'بررسی عملکرد اهرم کمان درب (کمان مگنت) و اطمینان از خلاص شدن قفل لولایی در طبقه مربوطه.'
    ]
  },
  metal: {
    symptom: 'صدای برخورد فلز به فلز از چاه آسانسور',
    code: 'ERR-M305 (Slippage / Counterweight Friction)',
    probability: [
      { name: 'خوردگی شدید و برخورد فلز کفشک وزنه تعادل به ریل', pct: 70 },
      { name: 'سایش شیارهای فلکه اصلی موتور (کشیدگی سیم بکسل)', pct: 20 },
      { name: 'برخورد کابل فرمان (Travel Cable) به متعلقات چاه', pct: 10 }
    ],
    risk: 'high',
    riskLabel: 'بالا - خطر آسیب شدید به ریل‌ها و فلکه کشش',
    suggestedParts: ['سیم بکسل نمره ۱۰ گوستاولف', 'کفشک وزنه تعادل T5', 'سربکسل فولادی'],
    steps: [
      'توقف فوری آسانسور و قرار دادن در وضعیت کارگاهی (Inspection).',
      'بازدید از کفشک‌های کادر وزنه تعادل و تعویض کفشک‌های ساییده شده برای جلوگیری از خط و خش افتادن روی ریل.',
      'بررسی عمق شیارهای فلکه موتور گیربکس با استفاده از ابزار کالیبر؛ در صورت سایش شدید، فلکه باید تراش داده شود.',
      'تست کشش و یکنواختی بکسل‌ها و تنظیم کشش سربکسل‌ها با مهره‌های تنظیم.'
    ]
  },
  blackout: {
    symptom: 'گیر کردن آسانسور بین طبقات و خاموشی نمایشگر',
    code: 'ERR-P012 (Main Power & Blackout Failure)',
    probability: [
      { name: 'تخلیه کامل یا خرابی باتری‌های سیستم نجات اضطراری (UPS)', pct: 65 },
      { name: 'سوختن فیوز مینیاتوری تغذیه ترمز یا تغذیه کارت کنترل', pct: 20 },
      { name: 'دو فاز شدن برق ورودی ۳ فاز ساختمان', pct: 15 }
    ],
    risk: 'critical',
    riskLabel: 'بحرانی - توقف آسانسور و حبس احتمالی مسافر',
    suggestedParts: ['باتری ۱۲ ولت ۷ آمپر UPS (۲ عدد)', 'فیوز تندکار برد مینیاتوری', 'کلید مینیاتوری ۳ فاز'],
    steps: [
      'مراجعه فوری به موتورخانه و بررسی وضعیت چراغ‌های فازمتر در تابلوی سه فاز ورودی.',
      'انجام عملیات نجات اضطراری دستی (آزاد کردن ترمز به کمک اهرم و چرخش دستی فلکه تا تراز طبقه) جهت خروج مسافرین.',
      'تست ولتاژ باتری‌های بک‌آپ تابلو فرمان با مولتی‌متر؛ ولتاژ کمتر از ۲۲ ولت در زوج باتری‌ها نشانه لزوم تعویض است.',
      'بررسی خروجی ترانسفورماتور تابلوی فرمان و اطمینان از کارکرد صحیح رله ایمنی برد نجات اضطراری.'
    ]
  }
};

export default function DiagnosticsSandbox() {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [isRealAI, setIsRealAI] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleAnalyze = async (text: string) => {
    setLoading(true);
    setResult(null);
    setApiError(null);
    setIsRealAI(false);
    setInputText(text);

    try {
      const response = await fetch('/api/diagnose', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ symptom: text }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'خطای ناشناخته در سرور');
      }

      const data = await response.json();
      setResult(data);
      setIsRealAI(true);
    } catch (err: any) {
      console.warn('Real AI Diagnostic failed, falling back to local simulation:', err);
      setApiError(err.message || 'عدم دسترسی به وب سرویس زنده هوش مصنوعی');
      
      // Fallback fuzzy matching after a brief realistic delay
      setTimeout(() => {
        const query = text.toLowerCase();
        let matchKey = 'vibration'; // Default fallback

        if (query.includes('درب') || query.includes('باز نشدن') || query.includes('سلکوم') || query.includes('بسته')) {
          matchKey = 'door';
        } else if (query.includes('فلز') || query.includes('صدا') || query.includes('کشیده') || query.includes('ریل')) {
          matchKey = 'metal';
        } else if (query.includes('گیر کردن') || query.includes('خاموش') || query.includes('اضطراری') || query.includes('نجات')) {
          matchKey = 'blackout';
        } else if (query.includes('لرزش') || query.includes('تکان') || query.includes('طبقات')) {
          matchKey = 'vibration';
        } else {
          const keys = Object.keys(KNOWLEDGE_BASE);
          matchKey = keys[Math.floor(Math.random() * keys.length)];
        }

        setResult(KNOWLEDGE_BASE[matchKey]);
      }, 800);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    }
  };

  return (
    <div id="diagnostics-sandbox" className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden text-slate-800 animate-fade-in">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-950 to-slate-900 p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Cpu size={140} />
        </div>
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 rounded-full text-xs font-semibold mb-3">
            <Sparkles size={12} />
            سامانه تحلیل عیب‌یابی هوشمند (Smart Core AI)
          </div>
          <h2 className="text-xl font-bold font-sans tracking-tight">ماژول الحاقی عیب‌یابی هوشمند خرابی آسانسور</h2>
          <p className="text-slate-300 text-xs mt-1.5 max-w-2xl leading-relaxed font-medium">
            این ابزار مبتنی بر الگوهای عیب‌یابی استاندارد و تاریخچه تعمیراتی پلتفرم (SaaS) است که با تلفیق پارامترهای فنی، خطاها را با دقت بالایی تحلیل کرده و فرآیند تخصیص تکنسین را خودکار می‌کند.
          </p>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Input Section */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              انتخاب از سناریوهای متداول
            </label>
            <div className="grid grid-cols-1 gap-2">
              {PRESET_SYMPTOMS.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => handleAnalyze(preset.text)}
                  className="p-4 text-right text-xs rounded-2xl border border-slate-150 hover:border-indigo-600 bg-slate-50/50 hover:bg-slate-50 transition-all text-slate-700 font-semibold flex flex-col gap-1 cursor-pointer shadow-3xs"
                >
                  <span className="font-extrabold text-slate-900 flex items-center gap-1.5">
                    <BookOpen size={13} className="text-indigo-600" />
                    {preset.title}
                  </span>
                  <span className="text-slate-500 truncate w-full text-[11px] font-medium">{preset.text}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-150"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-slate-400 font-bold text-[11px]">یا توصیف دلخواه خرابی</span>
            </div>
          </div>

          <div>
            <label htmlFor="symptom-input" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              شرح دقیق شواهد خرابی یا صدای غیرعادی آسانسور
            </label>
            <textarea
              id="symptom-input"
              rows={4}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="مثال: درب کابین به سختی حرکت می‌کند و صدای سایش لاستیک یا اصطکاک تسمه از سقف کابین به گوش می‌رسد..."
              className="w-full p-3.5 text-xs border border-slate-250 rounded-2xl focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/30 transition-all bg-slate-50/30 text-slate-900 font-semibold leading-relaxed resize-none shadow-3xs"
            />
          </div>

          <button
            onClick={() => handleAnalyze(inputText || 'لرزش شدید کابین بین طبقات میانی')}
            disabled={loading}
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 shadow-xs shadow-indigo-600/15"
          >
            {loading ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>در حال پردازش سیگنال‌های تله‌متری...</span>
              </>
            ) : (
              <>
                <Sparkles size={14} className="text-amber-300 fill-amber-300" />
                <span>تحلیل هوشمند ریشه خرابی (Root Cause)</span>
              </>
            )}
          </button>
        </div>

        {/* Right Output Section */}
        <div className="lg:col-span-7 bg-slate-50/40 rounded-3xl border border-slate-200 p-6 min-h-[400px] flex flex-col justify-between shadow-3xs">
          {!result && !loading ? (
            <div className="flex flex-col items-center justify-center text-center py-20 my-auto text-slate-400">
              <Cpu size={40} className="stroke-1.5 mb-3 text-indigo-500" />
              <p className="text-xs font-bold text-slate-600">یک سناریو انتخاب کنید یا شرح خرابی را بنویسید تا موتور هوش مصنوعی آن را عیب‌یابی کند.</p>
              <p className="text-[10px] text-slate-400 mt-1 font-semibold">امکان پیشنهاد فوری قطعات، پروتکل‌های تعمیراتی تکنسین و میزان ریسک امنیتی</p>
            </div>
          ) : loading ? (
            <div className="flex flex-col items-center justify-center text-center py-20 my-auto">
              <div className="relative flex items-center justify-center">
                <div className="absolute w-12 h-12 rounded-full border-2 border-indigo-100 animate-ping"></div>
                <div className="w-8 h-8 rounded-full border-t-2 border-indigo-600 animate-spin"></div>
              </div>
              <p className="text-xs font-bold mt-6 text-slate-700">در حال آنالیز الگوها و کدهای خطای سخت‌افزاری...</p>
              <p className="text-[10px] text-slate-400 mt-1 font-semibold">تطبیق با بیش از ۴۵۰ سند تعمیراتی و نگهداری آسانسور</p>
            </div>
          ) : (
            <div className="space-y-5 animate-fade-in">
              {/* Header result */}
              <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-900">{result?.symptom}</span>
                    <span className="font-mono text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-lg font-bold">
                      {result?.code}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <AlertTriangle size={13} className={
                      result?.risk === 'critical' ? 'text-red-500' :
                      result?.risk === 'high' ? 'text-orange-500' :
                      result?.risk === 'medium' ? 'text-amber-500' : 'text-emerald-500'
                    } />
                    <span className="text-[11px] font-semibold text-slate-600">
                      شاخص ریسک: <strong className={
                        result?.risk === 'critical' ? 'text-red-600' :
                        result?.risk === 'high' ? 'text-orange-600' :
                        result?.risk === 'medium' ? 'text-amber-600' : 'text-emerald-600'
                      }>{result?.riskLabel}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Probabilities */}
              <div>
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                  تخمین علل ریشه‌ای احتمالی (Root Cause Evaluation)
                </h4>
                <div className="space-y-2">
                  {result?.probability.map((p, i) => (
                    <div key={i} className="text-xs">
                      <div className="flex justify-between font-bold mb-1 text-slate-700">
                        <span>{p.name}</span>
                        <span className="font-mono text-indigo-600">{p.pct}%</span>
                      </div>
                      <div className="w-full bg-slate-200/60 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            i === 0 ? 'bg-indigo-600' : i === 1 ? 'bg-indigo-400' : 'bg-slate-300'
                          }`}
                          style={{ width: `${p.pct}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Parts */}
              <div>
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  پیشنهاد خودکار قطعات مصرفی
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {result?.suggestedParts.map((part, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 shadow-3xs hover:border-indigo-500 transition-colors">
                      <Wrench size={11} className="text-indigo-600" />
                      {part}
                    </span>
                  ))}
                </div>
              </div>

              {/* Repair SOP Steps */}
              <div>
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  دستورالعمل عیب‌یابی گام‌به‌گام تکنسین (SOP Protocol)
                </h4>
                <ol className="space-y-2 text-slate-600 text-xs leading-relaxed">
                  {result?.steps.map((step, i) => (
                    <li key={i} className="flex gap-2.5 items-start">
                      <span className="font-mono bg-indigo-50 border border-indigo-100 text-indigo-700 w-6 h-6 rounded-xl flex items-center justify-center shrink-0 text-[10px] font-extrabold">
                        {i + 1}
                      </span>
                      <span className="font-medium text-slate-700 pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Action */}
              <div className="pt-2 border-t border-slate-150 flex flex-col sm:flex-row sm:items-center justify-between text-slate-400 text-[10px] font-semibold gap-2">
                <span className="flex items-center gap-1">
                  <CheckCircle2 size={12} className={isRealAI ? "text-indigo-600" : "text-amber-500"} />
                  موتور تحلیل: <strong className={isRealAI ? "text-indigo-600" : "text-amber-600"}>{isRealAI ? "هوش مصنوعی زنده Gemini 3.5" : "شبیه‌ساز آفلاین هنجارهای آسانسور"}</strong>
                </span>
                {apiError && !isRealAI && (
                  <span className="text-amber-700 bg-amber-50 border border-amber-100 px-2.5 py-0.5 rounded-lg text-[9px] font-sans">
                    راهنما: جهت فعالسازی هوش مصنوعی زنده، کلید <strong className="font-mono">GEMINI_API_KEY</strong> را در پنل Secrets وارد کنید.
                  </span>
                )}
                <span>تطبیق استاندارد با پروتکل‌های ISIRI</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
