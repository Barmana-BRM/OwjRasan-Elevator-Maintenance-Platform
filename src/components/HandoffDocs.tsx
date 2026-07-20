import React, { useState } from 'react';
import { Layers, Database, BookOpen, Cpu, Check, Box, Code, Settings, Share2, MapPin, Eye, FileText, Smartphone } from 'lucide-react';

interface TechBadgeProps {
  label: string;
}

const TechBadge: React.FC<TechBadgeProps> = ({ label }) => (
  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-700 font-mono text-[9px] font-bold mr-1 mb-1">
    {label}
  </span>
);

export default function HandoffDocs() {
  const [activeTab, setActiveTab] = useState<'modules' | 'database' | 'system'>('modules');
  const [selectedFutureModule, setSelectedFutureModule] = useState<string | null>(null);

  const coreModules = [
    { name: 'Core Engine (هسته اصلی)', desc: 'مدیریت داده‌های پایه ساختمان‌ها، مشتریان و تکنسین‌ها', tech: ['NestJS', 'Prisma', 'PostgreSQL'] },
    { name: 'Auth & RBAC (احراز هویت)', desc: 'سیستم ثبت نام پیامکی، ورود امن JWT و کنترل دسترسی نقش‌محور', tech: ['NestJS JWT', 'Redis'] },
    { name: 'Service Orders (مدیریت سفارش)', desc: 'فرآیند ثبت سرویس دوره‌ای و اضطراری و ارجاع اتوماتیک به تکنسین', tech: ['PostgreSQL', 'Socket.io'] },
    { name: 'Billing & Payments (مالی و پرداخت)', desc: 'صدور فاکتور و پیش‌فاکتور، اتصال به درگاه‌های بانکی و سیستم مانده بدهی', tech: ['Zarinpal API', 'NestJS Scheduler'] },
    { name: 'Notification Service (اطلاع‌رسانی)', desc: 'سیستم اطلاع‌رسانی بی‌درنگ درون‌برنامه‌ای، پیامکی و ایمیل', tech: ['RabbitMQ', 'Kavenegar SMS'] },
    { name: 'Storage Module (مدیریت رسانه)', desc: 'ذخیره‌سازی تصاویر تعمیرات، امضای دیجیتال و ویدئوهای کوتاه سرویس', tech: ['MinIO', 'S3 SDK'] }
  ];

  const futureModules = [
    {
      id: 'gps',
      name: 'مسیریابی و GPS تکنسین‌ها',
      desc: 'مانیتورینگ زنده موقعیت مکانی تکنسین‌های فعال روی نقشه و تخمین خودکار زمان رسیدن (ETA) به چاه آسانسور برای سرویس‌های اضطراری.',
      tech: ['Leaflet / Mapbox', 'Redis Geo', 'WebSockets']
    },
    {
      id: 'ai-diag',
      name: 'هوش مصنوعی عیب‌یابی (Fault AI)',
      desc: 'تحلیل کدهای خطای ارسالی از بورد مگنتیک آسانسورها، پردازش زبان طبیعی شکایات کاربران برای یافتن خطاها و پیشنهاد فوری قطعات مورد نیاز.',
      tech: ['Google Gemini API', 'TensorFlow Light']
    },
    {
      id: 'ocr',
      name: 'سیستم هوشمند OCR قبض‌ها',
      desc: 'اسکن اتوماتیک قبوض قدیمی کاغذی سرویس، استخراج اطلاعات قطعات مصرفی و فاکتورها، و همگام‌سازی آن‌ها با دیتابیس مرکزی بدون نیاز به تایپ دستی.',
      tech: ['Tesseract.js', 'NestJS File Interceptor']
    },
    {
      id: 'pwa',
      name: 'نسخه موبایل PWA تکنسین',
      desc: 'قابلیت کارکرد آفلاین تکنسین در داخل موتورخانه‌ها و زیرزمین‌ها (فاقد آنتن‌دهی)، ذخیره‌سازی داده‌های سرویس در IndexedDB و ارسال خودکار پس از اتصال مجدد.',
      tech: ['Service Workers', 'Workbox', 'IndexedDB']
    },
    {
      id: 'erp',
      name: 'اتصال به سیستم‌های مالی ERP / CRM',
      desc: 'اتصال دوطرفه از طریق RESTful APIs به سیستم‌های حسابداری نظیر همکاران سیستم، سپیدار، برای انتقال فاکتورها و وضعیت مالی شرکت.',
      tech: ['Webhooks', 'REST Client', 'OAuth 2.0']
    },
    {
      id: 'smart-contract',
      name: 'قراردادهای هوشمند سالانه',
      desc: 'سیستم زمان‌بندی هوشمند تمدید خودکار قراردادهای پشتیبانی، تسویه‌حساب دوره‌ای و پایش SLA سرویس‌دهی شرکت به ساختمان‌ها.',
      tech: ['NestJS Cron Tasks', 'PDF Generator']
    }
  ];

  const entitySchemas = [
    {
      name: 'Building (ساختمان)',
      fields: [
        { name: 'id', type: 'UUID (PK)', desc: 'شناسه منحصربه‌فرد' },
        { name: 'name', type: 'VARCHAR', desc: 'نام ساختمان یا مجتمع' },
        { name: 'address', type: 'TEXT', desc: 'آدرس کامل پستی' },
        { name: 'customer_id', type: 'UUID (FK)', desc: 'شناسه مشتری (مالک یا مدیر)' },
        { name: 'elevator_type', type: 'VARCHAR', desc: 'نوع آسانسور (گیرلس، هیدرولیک و...)' },
        { name: 'floors_count', type: 'INT', desc: 'تعداد طبقات' },
        { name: 'last_service_date', type: 'TIMESTAMP', desc: 'تاریخ آخرین بازدید دوره‌ای' },
        { name: 'status', type: 'ENUM', desc: 'وضعیت کارکرد (فعال، هشدار، متوقف)' }
      ]
    },
    {
      name: 'ServiceOrder (قبض و درخواست سرویس)',
      fields: [
        { name: 'id', type: 'UUID (PK)', desc: 'شناسه منحصربه‌فرد سفارش' },
        { name: 'building_id', type: 'UUID (FK)', desc: 'شناسه ساختمان مرجع' },
        { name: 'technician_id', type: 'UUID (FK)', desc: 'تکنسین تخصیص‌یافته' },
        { name: 'type', type: 'ENUM', desc: 'نوع درخواست (دوری‌ای، اضطراری، تعمیرات)' },
        { name: 'status', type: 'ENUM', desc: 'وضعیت جریان‌کار (ارجاع‌شده، در حال اجرا، تکمیل تکنسین، تاییدشده، پرداخت‌شده)' },
        { name: 'priority', type: 'ENUM', desc: 'سطح اهمیت (بحرانی، بالا، متوسط، کم)' },
        { name: 'start_time', type: 'TIMESTAMP', desc: 'زمان شروع کار تکنسین در محل' },
        { name: 'end_time', type: 'TIMESTAMP', desc: 'زمان زدن دکمه پایان کار' },
        { name: 'technician_notes', type: 'TEXT', desc: 'توضیحات و گزارش فنی تکنسین' },
        { name: 'client_signature', type: 'TEXT (Base64)', desc: 'امضای الکترونیکی ثبت‌شده مشتری' }
      ]
    },
    {
      name: 'Invoice (فاکتور خدمات و قطعات)',
      fields: [
        { name: 'id', type: 'UUID (PK)', desc: 'شناسه فاکتور' },
        { name: 'order_id', type: 'UUID (FK)', desc: 'شناسه قبض مرجع' },
        { name: 'sub_total', type: 'DECIMAL', desc: 'مجموع هزینه خدمات و قطعات' },
        { name: 'tax_amount', type: 'DECIMAL', desc: 'مالیات بر ارزش افزوده (۹ درصد)' },
        { name: 'status', type: 'ENUM', desc: 'وضعیت پرداخت (معلق، پرداخت‌شده)' },
        { name: 'due_date', type: 'TIMESTAMP', desc: 'مهلت پرداخت فاکتور' }
      ]
    }
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden text-slate-800 animate-fade-in">
      {/* Header */}
      <div className="border-b border-slate-200/60 p-6 bg-slate-50/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold font-sans tracking-tight text-slate-900 flex items-center gap-2">
              <Layers size={18} className="text-indigo-600" />
              مستندات معماری ماژولار و تحویل فنی (SaaS Developer Handoff)
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              راهنمای ساختار توسعه نرم‌افزار، معماری پایگاه داده، سناریوهای ماژولار حال و آینده و مستندات آماده برنامه‌نویسی.
            </p>
          </div>
          {/* Action buttons */}
          <div className="flex gap-2 shrink-0">
            <span className="px-3 py-1 bg-indigo-600 text-white rounded-xl text-[11px] font-bold flex items-center gap-1.5 font-sans shadow-xs shadow-indigo-600/10">
              <Code size={12} />
              معماری Enterprise Ready
            </span>
          </div>
        </div>

        {/* Tab selector */}
        <div className="flex border-b border-slate-200 mt-6 -mb-6">
          <button
            onClick={() => setActiveTab('modules')}
            className={`pb-3 text-xs px-4 border-b-2 transition-all cursor-pointer ${
              activeTab === 'modules'
                ? 'border-indigo-600 text-indigo-600 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-600 font-semibold'
            }`}
          >
            ماژول‌های سیستم (فعال و آینده)
          </button>
          <button
            onClick={() => setActiveTab('database')}
            className={`pb-3 text-xs px-4 border-b-2 transition-all cursor-pointer ${
              activeTab === 'database'
                ? 'border-indigo-600 text-indigo-600 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-600 font-semibold'
            }`}
          >
            مدل داده و فیلدهای دیتابیس (ERD Schema)
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`pb-3 text-xs px-4 border-b-2 transition-all cursor-pointer ${
              activeTab === 'system'
                ? 'border-indigo-600 text-indigo-600 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-600 font-semibold'
            }`}
          >
            سیستم طراحی و پشته تکنولوژی (Stack)
          </button>
        </div>
      </div>

      <div className="p-6">
        {/* TAB 1: MODULES */}
        {activeTab === 'modules' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">ماژول‌های فعال هسته (Core Modules)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {coreModules.map((m, idx) => (
                  <div key={idx} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/30 hover:bg-slate-50/80 transition-all shadow-3xs">
                    <div className="flex items-center gap-2 mb-1.5">
                      <div className="w-5 h-5 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                        <Box size={10} />
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-900">{m.name}</h4>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed mb-3 font-semibold">{m.desc}</p>
                    <div className="flex flex-wrap">
                      {m.tech.map((t, tIdx) => (
                        <TechBadge key={tIdx} label={t} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-150">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">نقشه راه توسعه و ماژول‌های آینده (Future SaaS Modules)</h3>
                <span className="text-[10px] text-slate-400 font-semibold">برای اطلاعات بیشتر روی هر ماژول کلیک کنید</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {futureModules.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedFutureModule(selectedFutureModule === m.id ? null : m.id)}
                    className={`p-5 text-right rounded-2xl border transition-all cursor-pointer flex flex-col justify-between h-full shadow-3xs ${
                      selectedFutureModule === m.id
                        ? 'border-indigo-600 bg-indigo-50/30'
                        : 'border-slate-200 bg-white hover:bg-slate-50/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5 w-full">
                        <span className="text-xs font-extrabold text-slate-950 flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${selectedFutureModule === m.id ? 'bg-indigo-600 animate-pulse' : 'bg-slate-300'}`} />
                          {m.name}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 bg-amber-50 border border-amber-200 text-amber-700 rounded font-sans font-extrabold">آینده</span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed mb-3 line-clamp-2 font-semibold">
                        {m.desc}
                      </p>
                    </div>
                    <div className="flex flex-wrap pt-2 border-t border-slate-100 w-full justify-between items-center">
                      <div className="flex flex-wrap">
                        {m.tech.map((t, tIdx) => (
                          <TechBadge key={tIdx} label={t} />
                        ))}
                      </div>
                      <span className="text-[9px] text-indigo-600 font-bold font-sans">بیشتر</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Expanded details of selected future module */}
              {selectedFutureModule && (
                <div className="mt-4 p-6 rounded-3xl border border-slate-800 bg-slate-950 text-white animate-fade-in shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                    <h4 className="text-xs font-extrabold flex items-center gap-2">
                      <Cpu size={14} className="text-indigo-400" />
                      سناریوی ادغام فنی: {futureModules.find(f => f.id === selectedFutureModule)?.name}
                    </h4>
                    <button
                      onClick={() => setSelectedFutureModule(null)}
                      className="text-xs text-slate-400 hover:text-white cursor-pointer font-bold"
                    >
                      بستن جزئیات ×
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300 font-medium">
                    {futureModules.find(f => f.id === selectedFutureModule)?.desc}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-800">
                    <div>
                      <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">پشته تکنولوژی پیشنهادی</h5>
                      <div className="flex flex-wrap">
                        {futureModules.find(f => f.id === selectedFutureModule)?.tech.map((t, idx) => (
                          <span key={idx} className="bg-slate-900 text-slate-200 px-2 py-0.5 border border-slate-800 rounded-md font-mono text-[10px] mr-1.5 mb-1">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">نحوه ارتباط با هسته اصلی (Integration)</h5>
                      <p className="text-[10px] text-slate-300 leading-relaxed font-semibold">
                        اتصال از طریق رویدادهای ناهمگام (Event-driven) با استفاده از صف‌های پیام <strong className="text-white">RabbitMQ</strong> جهت مقیاس‌پذیری افقی بالا و عدم فشار روی دیتابیس اصلی PostgreSQL.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: DATABASE */}
        {activeTab === 'database' && (
          <div className="space-y-6">
            <div className="bg-slate-950 text-white rounded-3xl p-6 font-mono text-[11px] overflow-x-auto border border-slate-800 relative shadow-sm">
              <div className="absolute top-2 left-2 px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-400 rounded-lg text-[9px]">PostgreSQL</div>
              <h4 className="text-xs font-bold text-slate-300 mb-3 border-b border-slate-800 pb-2">Prisma Schema Draft</h4>
              <pre className="text-slate-300 leading-relaxed">
{`datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Building {
  id              String        @id @default(uuid())
  name            String
  address         String
  customerName    String
  customerPhone   String
  elevatorType    String
  floors          Int
  status          BuildingStatus @default(ACTIVE)
  serviceOrders   ServiceOrder[]
  createdAt       DateTime      @default(now())
}

model Technician {
  id              String        @id @default(uuid())
  name            String
  phone           String        @unique
  specialty       String
  status          TechStatus    @default(OFFLINE)
  completedCount  Int           @default(0)
  rating          Float         @default(5.0)
  serviceOrders   ServiceOrder[]
}`}
              </pre>
            </div>

            <div>
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">ساختار جداول رابطه ای (Relational Entity Schemas)</h3>
              <div className="space-y-4">
                {entitySchemas.map((schema, sIdx) => (
                  <div key={sIdx} className="border border-slate-200 rounded-2xl overflow-hidden shadow-3xs">
                    <div className="bg-slate-50/80 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
                      <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                        <Database size={13} className="text-indigo-600" />
                        مدل داده: {schema.name}
                      </span>
                    </div>
                    <table className="w-full text-right text-xs">
                      <thead>
                        <tr className="bg-slate-100/40 text-slate-500 border-b border-slate-200">
                          <th className="px-4 py-2.5 font-bold">نام ستون (Column)</th>
                          <th className="px-4 py-2.5 font-bold">نوع داده (Type)</th>
                          <th className="px-4 py-2.5 font-bold">توضیحات و عملکرد</th>
                        </tr>
                      </thead>
                      <tbody>
                        {schema.fields.map((f, fIdx) => (
                          <tr key={fIdx} className="border-b border-slate-150 hover:bg-slate-50/40 text-slate-700 font-medium">
                            <td className="px-4 py-2.5 font-mono font-bold text-slate-900">{f.name}</td>
                            <td className="px-4 py-2.5 text-[10px]"><span className="px-1.5 py-0.5 bg-indigo-50/50 border border-indigo-100 rounded-md text-indigo-700 font-mono font-bold">{f.type}</span></td>
                            <td className="px-4 py-2.5 text-slate-500">{f.desc}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SYSTEM DESIGN & STACK */}
        {activeTab === 'system' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">معماری استقرار و دگرگونی (Infrastructure & Deploy)</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 text-xs font-extrabold text-indigo-700">۱</div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">کانتینرسازی Docker & Nginx</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed font-semibold">
                        تمام سرویس‌های بک‌اند (NestJS) و فرانت‌اند (Next.js) در ایمیج‌های چندمرحله‌ای (Multi-stage Docker) پکیج شده و توسط Nginx به صورت مهندسی معکوس پروکسی می‌شوند.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 text-xs font-extrabold text-indigo-700">۲</div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Kubernetes Ready Architecture</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed font-semibold">
                        تعریف مانیفست‌های Deployment و Service آماده ورود به کلاستر کوبرنتیز با قابلیت خودکار افزایش ظرفیت افقی (Horizontal Pod Autoscaling) بر اساس بار CPU و RAM ترافیک کاربران.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 text-xs font-extrabold text-indigo-700">۳</div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">حافظه پنهان Redis & پیام‌رسان RabbitMQ</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed font-semibold">
                        ذخیره کش سشن‌ها، کدهای تایید موقت پیامکی و داده‌های GPS متحرک تکنسین‌ها در لایه رم Redis و مدیریت کارهای سنگین پس‌زمینه مثل تولید گزارش با توزیع صف RabbitMQ.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">قوانین و پالت سیستم طراحی (Design System Token Guide)</h3>
                <div className="bg-slate-50/40 border border-slate-200 p-5 rounded-2xl space-y-4 shadow-3xs">
                  <div>
                    <h4 className="text-xs font-bold text-slate-950 mb-2">پالت رنگی (Visual Palette)</h4>
                    <div className="grid grid-cols-4 gap-2">
                      <div>
                        <div className="h-8 rounded-lg bg-slate-950 border border-slate-900" />
                        <span className="text-[9px] font-mono block text-center mt-1 text-slate-500 font-bold">Slate 950</span>
                      </div>
                      <div>
                        <div className="h-8 rounded-lg bg-slate-100 border border-slate-200" />
                        <span className="text-[9px] font-mono block text-center mt-1 text-slate-500 font-bold">Slate 100</span>
                      </div>
                      <div>
                        <div className="h-8 rounded-lg bg-indigo-600" />
                        <span className="text-[9px] font-mono block text-center mt-1 text-slate-500 font-bold">Indigo 600</span>
                      </div>
                      <div>
                        <div className="h-8 rounded-lg bg-red-600" />
                        <span className="text-[9px] font-mono block text-center mt-1 text-slate-500 font-bold">Red 600</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-950 mb-1.5">فونت پیش‌فرض سیستم</h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                      فونت هندسی و مدر <strong className="text-indigo-600">Vazirmatn</strong> با لایه‌بندی اندازه‌های ۱۰پیکسل برای اطلاعات خرد، ۱۲پیکسل برای متون عمومی بدنه و ۱۴ تا ۱۸پیکسل برای هدرهای بخش‌ها.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-950 mb-1.5">تطبیق کامل موبایل (Mobile First)</h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                      بهینه‌سازی دکمه‌های کنترلی با حداقل ۴۴ پیکسل عرض جهت تاچ آسان توسط تکنسین در موتورخانه‌های تاریک یا مشتریان سالخورده، و انیمیشن‌های نرم برای لایه‌ها به وسیله Motion.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
