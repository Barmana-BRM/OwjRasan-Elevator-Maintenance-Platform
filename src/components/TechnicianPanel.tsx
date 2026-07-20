import React, { useState, useEffect } from 'react';
import { Technician, ServiceOrder, Part } from '../types';
import { AVAILABLE_PARTS } from '../data';
import { CardListSkeleton } from './Skeleton';
import { 
  Wrench, Clipboard, CheckSquare, Phone, MapPin, 
  Play, CheckCircle2, ChevronRight, PlayCircle, Plus, Trash2, Camera, User, FileSignature, Star, Calendar, Activity, Zap
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar
} from 'recharts';
import { motion } from 'motion/react';

interface TechnicianPanelProps {
  technicians: Technician[];
  serviceOrders: ServiceOrder[];
  onStartService: (id: string, startTime: string) => void;
  onSubmitReport: (id: string, notes: string, parts: Part[], signature: string, endTime: string) => void;
}

export default function TechnicianPanel({
  technicians,
  serviceOrders,
  onStartService,
  onSubmitReport
}: TechnicianPanelProps) {
  // Simulator: let the user choose which technician they are acting as
  const [selectedTechId, setSelectedTechId] = useState<string>(technicians[0]?.id || '');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300); // 300ms transition time
    return () => clearTimeout(timer);
  }, [selectedTechId]);

  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  // Form states for active job
  const [techNotes, setTechNotes] = useState('');
  const [usedParts, setUsedParts] = useState<Part[]>([]);
  const [clientSignName, setClientSignName] = useState('');
  
  // Media upload simulation state
  const [imgUploading, setImgUploading] = useState(false);
  const [videoUploading, setVideoUploading] = useState(false);
  const [uploadedImgs, setUploadedImgs] = useState<string[]>([]);
  const [uploadedVideo, setUploadedVideo] = useState<string | null>(null);

  const activeTech = technicians.find(t => t.id === selectedTechId) || technicians[0];
  
  // Filter jobs for this active technician
  const assignedJobs = serviceOrders.filter(so => so.technicianId === selectedTechId && so.status === 'assigned');
  const inProgressJobs = serviceOrders.filter(so => so.technicianId === selectedTechId && so.status === 'in_progress');
  const finishedJobs = serviceOrders.filter(so => so.technicianId === selectedTechId && (so.status === 'completed_by_tech' || so.status === 'approved' || so.status === 'paid'));

  const currentActiveJob = serviceOrders.find(so => so.id === activeJobId);

  const handleStartWork = (jobId: string) => {
    const timeNow = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    onStartService(jobId, timeNow);
    setActiveJobId(jobId);
    // Reset forms
    setTechNotes('');
    setUsedParts([]);
    setClientSignName('');
    setUploadedImgs([]);
    setUploadedVideo(null);
  };

  const handleAddPart = (partId: string) => {
    const orig = AVAILABLE_PARTS.find(p => p.id === partId);
    if (!orig) return;
    const exists = usedParts.find(p => p.id === partId);
    if (exists) {
      setUsedParts(usedParts.map(p => p.id === partId ? { ...p, quantity: p.quantity + 1 } : p));
    } else {
      setUsedParts([...usedParts, { id: orig.id, name: orig.name, price: orig.price, quantity: 1 }]);
    }
  };

  const handleRemovePart = (partId: string) => {
    setUsedParts(usedParts.filter(p => p.id !== partId));
  };

  const handleSimulateImgUpload = () => {
    setImgUploading(true);
    setTimeout(() => {
      setUploadedImgs(['https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=400&auto=format&fit=crop']);
      setImgUploading(false);
    }, 1500);
  };

  const handleSimulateVideoUpload = () => {
    setVideoUploading(true);
    setTimeout(() => {
      setUploadedVideo('report_video_elevator.mp4');
      setVideoUploading(false);
    }, 1800);
  };

  const handleSubmitJobReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJobId || !techNotes || !clientSignName) return;
    
    const timeNow = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    onSubmitReport(
      activeJobId,
      techNotes,
      usedParts,
      clientSignName + ' - امضا دیجیتال تایید',
      timeNow
    );
    
    // Reset
    setActiveJobId(null);
    setTechNotes('');
    setUsedParts([]);
    setClientSignName('');
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto text-neutral-800">
      {/* Technician Switcher Simulator bar */}
      <div className="bg-slate-950 text-white rounded-3xl p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-bold bg-indigo-600 text-white px-2.5 py-1 rounded-full font-sans shadow-xs">تکنسین فعال</span>
          <span className="text-xs text-slate-300">برای آزمایش گردش کار، پروفایل تکنسین را تغییر دهید:</span>
        </div>
        <select
          value={selectedTechId}
          onChange={(e) => {
            setSelectedTechId(e.target.value);
            setActiveJobId(null); // Reset active job view on swap
          }}
          className="p-2 bg-slate-900 text-white border border-slate-800 rounded-xl text-xs font-bold focus:outline-none focus:border-indigo-500"
        >
          {technicians.map(t => (
            <option key={t.id} value={t.id}>{t.name} ({t.specialty})</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="pt-4">
          <CardListSkeleton count={3} />
        </div>
      ) : (
        <>
          {/* Main Technician Workspace */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Tech Header */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-4xl">{activeTech?.avatar}</span>
            <div>
              <h2 className="text-base font-bold text-slate-900">{activeTech?.name}</h2>
              <p className="text-xs text-slate-500 font-bold">{activeTech?.specialty}</p>
            </div>
          </div>
          <div className="text-left font-sans">
            <span className="text-[10px] text-slate-400 block uppercase">امتیاز مأموریت</span>
            <span className="text-xs font-black text-amber-500">★ {activeTech?.rating}</span>
          </div>
        </div>

        <div className="p-5">
          {/* Active Job View or Jobs List */}
          {activeJobId && currentActiveJob ? (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-1.5 text-slate-500 text-xs pb-3 border-b border-slate-100">
                <button 
                  onClick={() => setActiveJobId(null)} 
                  className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ChevronRight size={14} /> بازگشت به لیست کارها
                </button>
                <span>/</span>
                <span className="text-slate-900 font-bold">تکمیل گزارش فنی: {currentActiveJob.buildingName}</span>
              </div>

              {/* Building reference info */}
              <div className="p-5 bg-slate-50/50 rounded-2xl border border-slate-200 space-y-2.5 text-xs">
                <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <MapPin size={13} className="text-indigo-600" />
                  موقعیت کارگاهی ساختمان
                </h3>
                <p className="text-slate-700 leading-relaxed font-semibold">{currentActiveJob.buildingName} - {currentActiveJob.description}</p>
                
                <div className="flex flex-col sm:flex-row gap-3 pt-2 text-[11px] border-t border-slate-100 text-slate-500">
                  <span className="flex items-center gap-1"><User size={12} /> تماس با مشتری: {currentActiveJob.customerName} ({currentActiveJob.buildingId})</span>
                  <a 
                    href={`tel:${activeTech.phone}`} 
                    className="text-indigo-600 hover:text-indigo-800 font-bold underline flex items-center gap-0.5"
                  >
                    📞 تماس سریع
                  </a>
                </div>
              </div>

              {/* Report form */}
              <form onSubmit={handleSubmitJobReport} className="space-y-5 text-xs">
                {/* Tech notes */}
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5" htmlFor="tech-notes-textarea">گزارش فنی اقدامات انجام شده (اقدامات و اورهال)</label>
                  <textarea
                    id="tech-notes-textarea"
                    rows={4}
                    value={techNotes}
                    onChange={(e) => setTechNotes(e.target.value)}
                    placeholder="شرح کامل کارکرد: مثلاً ریلاژ مجدد ریل‌های راهنما انجام شد، کفشک ساییده شده کابین تعویض شد..."
                    className="w-full p-3.5 border border-slate-250 rounded-xl focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/30 font-sans leading-relaxed resize-none bg-slate-50/30 transition-all"
                    required
                  />
                </div>

                {/* Used parts selection */}
                <div className="space-y-2">
                  <label className="block text-slate-500 font-bold">ثبت قطعات مصرفی و لوازم جانبی</label>
                  
                  {usedParts.length > 0 && (
                    <div className="space-y-1.5 max-w-md">
                      {usedParts.map((p, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 border border-slate-200 rounded-xl bg-slate-50/50">
                          <div>
                            <span className="font-bold text-slate-900">{p.name}</span>
                            <span className="font-sans text-[10px] text-slate-400 block">{p.quantity} عدد × {p.price.toLocaleString('fa-IR')} ریال</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemovePart(p.id)}
                            className="text-red-500 hover:text-red-700 font-bold cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          handleAddPart(e.target.value);
                          e.target.value = ''; // Reset select
                        }
                      }}
                      className="flex-1 p-2.5 border border-slate-250 rounded-xl focus:outline-none focus:border-indigo-600 bg-white"
                    >
                      <option value="">-- برای اضافه کردن قطعه مصرفی کلیک کنید --</option>
                      {AVAILABLE_PARTS.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.price.toLocaleString('fa-IR')} ریال)</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Photo and Video Recording (Simulated) */}
                <div>
                  <label className="block text-slate-500 font-bold mb-2">ضبط فیلم کوتاه و تصویر تایید اتمام کار</label>
                  <div className="grid grid-cols-2 gap-3">
                    {/* Image Box */}
                    <div className="border border-dashed border-slate-300 rounded-2xl p-4 text-center flex flex-col items-center justify-center min-h-[110px] bg-slate-50/50 hover:border-indigo-500 hover:bg-slate-50/80 transition-all">
                      {uploadedImgs.length > 0 ? (
                        <div className="space-y-1">
                          <CheckCircle2 size={16} className="text-emerald-500 mx-auto" />
                          <span className="text-[10px] text-slate-700 block font-sans">۱ تصویر پیوست شد</span>
                          <span className="text-[8px] text-slate-400 block truncate max-w-[120px]">{uploadedImgs[0]}</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSimulateImgUpload}
                          disabled={imgUploading}
                          className="w-full h-full flex flex-col items-center justify-center cursor-pointer"
                        >
                          <Camera size={18} className="text-slate-400 mb-1" />
                          <span className="text-[10px] text-slate-600 font-semibold">
                            {imgUploading ? 'در حال آپلود...' : 'گرفتن تصویر کارگاه'}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Video Box */}
                    <div className="border border-dashed border-slate-300 rounded-2xl p-4 text-center flex flex-col items-center justify-center min-h-[110px] bg-slate-50/50 hover:border-indigo-500 hover:bg-slate-50/80 transition-all">
                      {uploadedVideo ? (
                        <div className="space-y-1">
                          <CheckCircle2 size={16} className="text-emerald-500 mx-auto" />
                          <span className="text-[10px] text-slate-700 block font-sans">ویدئو ۱۰ ثانیه پیوست شد</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSimulateVideoUpload}
                          disabled={videoUploading}
                          className="w-full h-full flex flex-col items-center justify-center cursor-pointer"
                        >
                          <PlayCircle size={18} className="text-slate-400 mb-1" />
                          <span className="text-[10px] text-slate-600 font-semibold">
                            {videoUploading ? 'در حال آپلود...' : 'ضبط ویدئو عملکرد'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Digital Signature */}
                <div className="p-5 border border-slate-200 rounded-2xl bg-slate-50/30 space-y-3">
                  <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <FileSignature size={14} className="text-indigo-600" />
                    امضای دیجیتال تحویل‌گیرنده ساختمان
                  </h4>
                  <p className="text-[10px] text-slate-400">نام کامل تحویل‌گیرنده یا مدیر مجتمع را وارد کنید تا امضای الکترونیک صادر شود:</p>
                  
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={clientSignName}
                      onChange={(e) => setClientSignName(e.target.value)}
                      placeholder="مثال: عباس محمدی (مدیر مجتمع)"
                      className="w-full p-2.5 border border-slate-250 rounded-xl focus:outline-none focus:border-indigo-600 font-sans text-xs bg-white text-slate-900 font-bold"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs shadow-indigo-600/15"
                >
                  <CheckCircle2 size={14} />
                  ثبت نهایی گزارش کار و صدور فاکتور
                </button>
              </form>
            </div>
          ) : (
            /* JOBS LISTS (Bento Grid Redesign) */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
              {/* BENTO GRID CELLS GO HERE */}
              {/* 1. CARD: Tech Stats & Mission Rating (1x1) */}
              <motion.div 
                whileHover={{ y: -5, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="bg-gradient-to-br from-indigo-950 to-slate-900 text-white p-5 rounded-3xl shadow-xs flex flex-col justify-between cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">راندمان عملکرد شما</span>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-4xl font-extrabold text-indigo-400 font-sans">★ {activeTech?.rating}</span>
                    </div>
                  </div>
                  <span className="p-2.5 bg-indigo-900/60 text-indigo-400 rounded-2xl">
                    <Star size={18} className="fill-indigo-400" />
                  </span>
                </div>
                <div className="border-t border-indigo-900/50 pt-3 flex justify-between text-[10px] text-slate-300 font-sans">
                  <span>امتیاز کل مشتریان</span>
                  <span className="text-emerald-400">تکنسین رتبه ممتاز</span>
                </div>
              </motion.div>

              {/* 2. CARD: Current Active Job Quick Status (1x1) */}
              <motion.div 
                whileHover={{ y: -5, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200 p-5 rounded-3xl shadow-xs flex flex-col justify-between cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">کارهای در جریان امروز</span>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-4xl font-extrabold text-amber-500 font-sans">
                        {inProgressJobs.length + assignedJobs.length}
                      </span>
                      <span className="text-xs text-slate-400 font-sans font-bold">مأموریت</span>
                    </div>
                  </div>
                  <span className={`p-2.5 rounded-2xl ${inProgressJobs.length > 0 ? 'bg-amber-50 text-amber-600 animate-pulse' : 'bg-slate-100 text-slate-400'}`}>
                    <Activity size={18} />
                  </span>
                </div>
                <div className="border-t border-slate-100 pt-3 flex justify-between text-[10px] text-slate-500">
                  <span>در حال اقدام: {inProgressJobs.length}</span>
                  <span className="text-indigo-600">جدید: {assignedJobs.length}</span>
                </div>
              </motion.div>

              {/* 3. CARD: Weekly Missions Completion Trend - Recharts Area Chart (2x2) */}
              <div className="md:col-span-2 row-span-2 bg-white border border-slate-200 p-6 rounded-3xl shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">نمودار مأموریت‌ها و ساعات حضور</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">ثبت ساعات کارکرد در عملیات اورهال و نگهداری منظم</p>
                    </div>
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg font-bold">هفتگی</span>
                  </div>

                  <div className="h-56 w-full text-xs font-sans text-slate-400">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={[
                          { name: 'هفته ۱', hours: 22 },
                          { name: 'هفته ۲', hours: 30 },
                          { name: 'هفته ۳', hours: 18 },
                          { name: 'هفته ۴', hours: 35 },
                          { name: 'هفته ۵', hours: 28 },
                          { name: 'هفته ۶', hours: 42 },
                        ]}
                        margin={{ top: 5, right: 0, left: -25, bottom: 5 }}
                      >
                        <defs>
                          <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                        <Tooltip 
                          contentStyle={{ 
                            direction: 'rtl', 
                            backgroundColor: '#0f172a', 
                            border: 'none', 
                            borderRadius: '12px',
                            color: '#fff',
                            fontSize: '11px',
                            fontFamily: 'Vazirmatn'
                          }} 
                        />
                        <Area type="monotone" dataKey="hours" stroke="#4f46e5" fillOpacity={1} fill="url(#colorHours)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 flex justify-between text-[10px] text-slate-500">
                  <span className="flex items-center gap-1"><Zap size={11} className="text-amber-500" /> میانگین امتیاز مشتری در بازخورد: ۴.۹/۵</span>
                  <span className="text-emerald-600 font-bold">آمادگی کامل ناوگان</span>
                </div>
              </div>

              {/* TEST MATCH OK */}
              {false && (
                null
              )}

              {/* 4. CARD: Assigned & In-Progress Tasks List (2x2) */}
              <div className="md:col-span-2 row-span-2 bg-white border border-slate-200 p-6 rounded-3xl shadow-xs flex flex-col justify-between">
                <div className="space-y-4">
                  <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">مأموریت‌های جدید و جاری امروز</h3>
                  
                  {inProgressJobs.length === 0 && assignedJobs.length === 0 ? (
                    <div className="p-12 text-center border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs">
                      کار ارجاع‌شده جدیدی برای امروز ثبت نشده است.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                      {/* In progress active job */}
                      {inProgressJobs.map((job) => (
                        <div key={job.id} className="p-4 border border-amber-300 rounded-2xl bg-amber-50/10 space-y-3 shadow-3xs">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="text-xs font-bold text-slate-900">{job.buildingName}</h4>
                              <span className="text-[9px] text-amber-600 font-sans block mt-0.5">⏰ شروع کار: {job.startTime}</span>
                            </div>
                            <span className="text-[9px] bg-red-600 text-white px-2 py-0.5 rounded font-sans uppercase animate-pulse">در حال اقدام</span>
                          </div>
                          <p className="text-[10px] text-slate-600 leading-relaxed font-semibold">{job.description}</p>
                          <button
                            onClick={() => setActiveJobId(job.id)}
                            className="w-full text-center py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] rounded-xl transition-all cursor-pointer shadow-3xs"
                          >
                            ورود به فرم تکمیل گزارش فنی
                          </button>
                        </div>
                      ))}

                      {/* Assigned but not started jobs */}
                      {assignedJobs.map((job) => (
                        <div key={job.id} className="p-4 border border-slate-200 rounded-2xl bg-slate-50/30 space-y-3 hover:border-indigo-400 transition-all">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="text-xs font-bold text-slate-900">{job.buildingName}</h4>
                              <span className="text-[9px] text-slate-400 font-sans block mt-0.5">📅 تاریخ ارجاع: {job.date}</span>
                            </div>
                            <span className="text-[9px] bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded-lg font-bold">جدید</span>
                          </div>
                          <p className="text-[10px] text-slate-600 leading-relaxed font-medium">{job.description}</p>
                          <button
                            onClick={() => handleStartWork(job.id)}
                            className="w-full py-2 bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white text-[10px] font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 shadow-3xs"
                          >
                            <Play size={10} className="fill-current" />
                            شروع عملیات سرویس‌دهی
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-100 pt-3 text-[10px] text-slate-400">
                  <span>سامانه پایش مأموریت تکنسین‌ها - نسخه v1.2.0</span>
                </div>
              </div>

              {/* 5. CARD: Recent Completed Services & Log Book (1x2 Tall) */}
              <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-xs flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3.5">دفترچه مأموریت‌های پایان یافته</h3>
                  {finishedJobs.length === 0 ? (
                    <p className="text-center text-[10px] text-slate-400 py-6 font-medium">سابقه کاری ثبت نشده است.</p>
                  ) : (
                    <div className="space-y-3.5 max-h-[165px] overflow-y-auto pr-1">
                      {finishedJobs.map((job) => (
                        <div key={job.id} className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 space-y-1">
                          <div className="flex justify-between items-center">
                            <h4 className="font-bold text-slate-800 text-[11px] truncate max-w-[120px]">{job.buildingName}</h4>
                            <span className="text-[8px] bg-emerald-50 text-emerald-700 px-1.5 py-0.2 rounded font-sans">ثبت شد</span>
                          </div>
                          <div className="flex justify-between text-[8px] text-slate-400 font-sans">
                            <span>📅 {job.date}</span>
                            <span>تایید فنی شده</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-100 pt-3 mt-3 text-center text-[9px] text-slate-400 font-sans">
                  <span>به‌روزرسانی خودکار GPS متصل است</span>
                </div>
              </div>

              {/* DEAD LEGACY CONTAINER CODES */}
              {false && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-amber-600 uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    مأموریت فعال جاری (In Progress)
                  </h3>
                  {inProgressJobs.map((job) => (
                    <div key={job.id} className="p-5 border border-amber-300 rounded-2xl bg-amber-50/20 space-y-3 shadow-sm">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">{job.buildingName}</h4>
                          <span className="text-[10px] text-slate-400 font-sans">شروع کار: {job.startTime}</span>
                        </div>
                        <span className="text-[9px] bg-red-600 text-white px-2 py-0.5 rounded font-sans uppercase">بحرانی</span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed font-semibold">{job.description}</p>
                      
                      <button
                        onClick={() => setActiveJobId(job.id)}
                        className="w-full text-center py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-2xs"
                      >
                        ورود به فرم تکمیل قبض سرویس
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Assigned but not started */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">مأموریت‌های جدید امروز</h3>
                {assignedJobs.length === 0 ? (
                  <div className="p-8 text-center border border-dashed border-slate-200 rounded-3xl text-slate-400 text-xs">
                    کار جدیدی برای ارجاع وجود ندارد.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {assignedJobs.map((job) => (
                      <div key={job.id} className="p-5 border border-slate-200 rounded-2xl bg-white space-y-3.5 hover:border-indigo-600 hover:shadow-xs transition-all">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="text-xs font-bold text-slate-900">{job.buildingName}</h4>
                            <span className="text-[10px] text-slate-400 font-sans">📅 {job.date}</span>
                          </div>
                          <span className="text-[9px] bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded-lg font-bold">جدید</span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed font-medium">{job.description}</p>
                        
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStartWork(job.id)}
                            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                          >
                            <Play size={12} className="fill-white" />
                            شروع عملیات سرویس
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* History / Completed tasks by this technician */}
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">سابقه کارهای اخیر شما</h3>
                <div className="space-y-2">
                  {finishedJobs.map((job) => (
                    <div key={job.id} className="p-4 border border-slate-100 rounded-xl bg-slate-50/50 flex items-center justify-between text-xs transition-colors">
                      <div>
                        <h4 className="font-bold text-slate-800">{job.buildingName}</h4>
                        <span className="text-[10px] text-slate-400 font-sans">📅 {job.date}</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        تکمیل شده
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
