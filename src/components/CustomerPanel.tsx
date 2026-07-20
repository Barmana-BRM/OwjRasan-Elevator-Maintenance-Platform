import React, { useState, useEffect } from 'react';
import { Building, ServiceOrder, Invoice, Contract, Ticket, Notification } from '../types';
import { DashboardSkeleton, TableSkeleton, CardListSkeleton } from './Skeleton';
import { 
  Building2, FileText, CheckCircle2, Clock, CreditCard, 
  AlertOctagon, Plus, Send, Download, HelpCircle, Play, X, CheckSquare,
  Star, Activity, Sparkles, Shield, User, ArrowUpRight, Bell
} from 'lucide-react';
import { motion } from 'motion/react';

interface CustomerPanelProps {
  buildings: Building[];
  serviceOrders: ServiceOrder[];
  invoices: Invoice[];
  contracts: Contract[];
  tickets: Ticket[];
  notifications?: Notification[];
  onPayInvoice: (invoiceId: string) => void;
  onSubmitFaultRequest: (buildingId: string, description: string) => void;
  onSubmitTicket: (buildingName: string, title: string, message: string) => void;
}

export default function CustomerPanel({
  buildings,
  serviceOrders,
  invoices,
  contracts,
  tickets,
  notifications = [],
  onPayInvoice,
  onSubmitFaultRequest,
  onSubmitTicket
}: CustomerPanelProps) {
  // Customer Selector (simulating different users)
  const [selectedBldId, setSelectedBldId] = useState<string>(buildings[0]?.id || '');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300); // 300ms transition time
    return () => clearTimeout(timer);
  }, [selectedBldId]);
  
  // Modals
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [selectedPayInvoice, setSelectedPayInvoice] = useState<Invoice | null>(null);
  const [isNewRequestOpen, setIsNewRequestOpen] = useState(false);
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);

  // Forms
  const [faultDesc, setFaultDesc] = useState('');
  const [tktTitle, setTktTitle] = useState('');
  const [tktMsg, setTktMsg] = useState('');

  // Load autosaved ticket draft on mount
  useEffect(() => {
    const savedTitle = localStorage.getItem('oj_draft_ticket_title');
    const savedMsg = localStorage.getItem('oj_draft_ticket_msg');
    if (savedTitle) setTktTitle(savedTitle);
    if (savedMsg) setTktMsg(savedMsg);
  }, []);

  // Autosave ticket draft when inputs change
  useEffect(() => {
    localStorage.setItem('oj_draft_ticket_title', tktTitle);
    localStorage.setItem('oj_draft_ticket_msg', tktMsg);
  }, [tktTitle, tktMsg]);

  // Payment fields
  const [cardNumber, setCardNumber] = useState('6219 8610 2201 4452');
  const [cvv2, setCvv2] = useState('334');
  const [expMonth, setExpMonth] = useState('۰۶');
  const [expYear, setExpYear] = useState('۰۹');
  const [pin2, setPin2] = useState('•••••');
  const [isPaying, setIsPaying] = useState(false);

  const activeBld = buildings.find(b => b.id === selectedBldId) || buildings[0];
  const customerName = activeBld?.customerName;

  // Filter items relative to this customer building
  const clientServices = serviceOrders.filter(so => so.buildingId === selectedBldId);
  const clientInvoices = invoices.filter(inv => inv.buildingName === activeBld?.name);
  const clientContracts = contracts.filter(c => c.buildingName === activeBld?.name);
  const clientTickets = tickets.filter(t => t.buildingName === activeBld?.name);

  // Outstanding balance
  const outstandingInvoices = clientInvoices.filter(inv => inv.status === 'pending');
  const outstandingBalance = outstandingInvoices.reduce((sum, inv) => sum + inv.amount, 0);

  const handleOpenPay = (invoice: Invoice) => {
    setSelectedPayInvoice(invoice);
    setIsPayOpen(true);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayInvoice) return;
    
    setIsPaying(true);
    // Simulate transaction delay
    setTimeout(() => {
      onPayInvoice(selectedPayInvoice.id);
      setIsPaying(false);
      setIsPayOpen(false);
      setSelectedPayInvoice(null);
    }, 1500);
  };

  const handleFaultSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faultDesc) return;
    
    onSubmitFaultRequest(selectedBldId, faultDesc);
    setIsNewRequestOpen(false);
    setFaultDesc('');
  };

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tktTitle || !tktMsg) return;

    onSubmitTicket(activeBld.name, tktTitle, tktMsg);
    setIsNewTicketOpen(false);
    setTktTitle('');
    setTktMsg('');
    localStorage.removeItem('oj_draft_ticket_title');
    localStorage.removeItem('oj_draft_ticket_msg');
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto text-neutral-800">
      {/* Customer Switcher Simulator */}
      <div className="bg-slate-950 text-white rounded-3xl p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-bold bg-indigo-600 text-white px-2.5 py-1 rounded-full font-sans shadow-xs">پنل نمایشی مشتری</span>
          <span className="text-xs text-slate-300">برای آزمایش نقش مشتری، مجتمع انتخابی را تغییر دهید:</span>
        </div>
        <select
          value={selectedBldId}
          onChange={(e) => {
            setSelectedBldId(e.target.value);
          }}
          className="p-2 bg-slate-900 text-white border border-slate-800 rounded-xl text-xs font-bold focus:outline-none focus:border-indigo-500"
        >
          {buildings.map(b => (
            <option key={b.id} value={b.id}>{b.name} ({b.customerName})</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="pt-4">
          <DashboardSkeleton />
        </div>
      ) : (
        <>
          {/* CUSTOMER AUTOMATED NOTIFICATIONS AND ALERTS FEED */}
      {notifications.filter(n => n.role === 'customer' && (n.message.includes(activeBld?.name) || n.message.includes(activeBld?.customerName))).length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-5 space-y-3.5 animate-fade-in shadow-3xs">
          <div className="flex items-center justify-between border-b border-amber-200/50 pb-2.5">
            <div className="flex items-center gap-2">
              <Bell size={15} className="text-amber-600 animate-bounce" />
              <h3 className="text-xs font-black text-amber-900 font-sans">اعلان‌های خودکار و هشدارهای سیستم (یادآوری برخط)</h3>
            </div>
            <span className="text-[9px] bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-lg font-bold font-sans">
              {notifications.filter(n => n.role === 'customer' && (n.message.includes(activeBld?.name) || n.message.includes(activeBld?.customerName))).length} هشدار جدید
            </span>
          </div>

          <div className="space-y-2.5">
            {notifications
              .filter(n => n.role === 'customer' && (n.message.includes(activeBld?.name) || n.message.includes(activeBld?.customerName)))
              .map((n) => (
                <div key={n.id} className="p-3 bg-white border border-amber-200/40 rounded-2xl flex items-start justify-between hover:scale-[1.01] transition-transform duration-300">
                  <div className="space-y-1 text-right">
                    <h4 className="font-extrabold text-[11px] text-amber-900 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      {n.title}
                    </h4>
                    <p className="text-[10px] text-amber-800 leading-normal font-sans">{n.message}</p>
                  </div>
                  <span className="text-[8px] text-amber-500 font-sans font-bold whitespace-nowrap shrink-0 ml-4 bg-amber-50 px-2 py-0.5 rounded-md">
                    {n.time}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* BENTO GRID CLIENT DASHBOARD */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
        
        {/* 1. CARD: Outstanding Balance (1x1) */}
        <motion.div 
          whileHover={{ y: -5, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="bg-white border border-slate-200 p-5 rounded-3xl shadow-xs flex flex-col justify-between cursor-pointer"
        >
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">بدهی معوقه کل</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className={`text-3xl font-extrabold font-sans ${outstandingBalance > 0 ? 'text-rose-600 animate-pulse' : 'text-emerald-600'}`}>
                  {outstandingBalance.toLocaleString('fa-IR')}
                </span>
                <span className="text-[10px] text-slate-400">ریال</span>
              </div>
            </div>
            <span className={`p-2.5 rounded-2xl ${outstandingBalance > 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
              <CreditCard size={18} />
            </span>
          </div>
          <div className="border-t border-slate-100 pt-3 flex justify-between text-[10px] text-slate-500 font-sans">
            <span>فاکتورهای پرداخت‌نشده: {outstandingInvoices.length}</span>
            <span>{outstandingBalance > 0 ? 'نیازمند تسویه فوری' : 'حساب تسویه کامل'}</span>
          </div>
        </motion.div>

        {/* 2. CARD: Elevator Health Indicator (1x1) */}
        <motion.div 
          whileHover={{ y: -5, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="bg-gradient-to-br from-slate-950 to-indigo-950 text-white p-5 rounded-3xl shadow-xs flex flex-col justify-between cursor-pointer"
        >
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">وضعیت فنی آسانسور شما</span>
              <div className="flex items-center gap-1.5 mt-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-sm font-extrabold text-emerald-400">استاندارد و ایمن</span>
              </div>
            </div>
            <span className="p-2.5 bg-indigo-900/40 text-indigo-400 rounded-2xl">
              <Activity size={18} className="animate-pulse" />
            </span>
          </div>
          <div className="border-t border-indigo-900/40 pt-3 flex justify-between text-[9px] text-slate-300 font-sans">
            <span>آخرین تست بارگذاری: موفق</span>
            <span className="text-indigo-400">سرویس دوره‌ای فعال</span>
          </div>
        </motion.div>

        {/* 3. CARD: Active Contract Info & Insurance (1x1) */}
        <motion.div 
          whileHover={{ y: -5, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="bg-white border border-slate-200 p-5 rounded-3xl shadow-xs flex flex-col justify-between cursor-pointer"
        >
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">بیمه‌نامه و گارانتی</span>
              {clientContracts.length > 0 ? (
                <div className="mt-1">
                  <span className="text-xs font-bold text-slate-800 font-sans">پایان اعتبار: {clientContracts[0].endDate}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5 font-sans">کد قرارداد: {clientContracts[0].id}</span>
                </div>
              ) : (
                <span className="text-xs text-slate-400 block mt-1">بدون قرارداد فعال</span>
              )}
            </div>
            <span className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl">
              <Shield size={18} />
            </span>
          </div>
          <div className="border-t border-slate-100 pt-3 text-[9px] text-slate-400 font-sans">
            <span>پوشش کامل خسارت بیمه دانا</span>
          </div>
        </motion.div>

        {/* 4. CARD: Interactive Action Hub (1x1) */}
        <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-xs flex flex-col justify-between">
          <div className="space-y-2 w-full">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">دسترسی سریع به پشتیبانی</span>
            
            <button
              onClick={() => setIsNewRequestOpen(true)}
              className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black rounded-xl flex items-center justify-center gap-1 cursor-pointer shadow-3xs hover:scale-[1.02] transition-transform"
            >
              <AlertOctagon size={12} />
              اعلام خرابی اضطراری آسانسور
            </button>

            <button
              onClick={() => setIsNewTicketOpen(true)}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-extrabold rounded-xl flex items-center justify-center gap-1 cursor-pointer shadow-3xs hover:scale-[1.02] transition-transform"
            >
              <HelpCircle size={12} />
              ارسال تیکت پشتیبانی جدید
            </button>
          </div>
          <div className="border-t border-slate-100 pt-2 text-[8px] text-slate-400 text-center font-sans">
            <span>پاسخگویی تیکت‌ها کمتر از ۳۰ دقیقه</span>
          </div>
        </div>

        {/* 5. CARD: Latest Bills & Quick Checkout (2x2) */}
        <div className="md:col-span-2 row-span-2 bg-white border border-slate-200 p-6 rounded-3xl shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">لیست فاکتورها و تراکنش‌ها</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">مشاهده فاکتورهای دوره‌ای، قطعات مصرفی و وضعیت تسویه</p>
              </div>
              <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-1 rounded-lg font-bold font-sans">ساختمان {activeBld?.name}</span>
            </div>

            {clientInvoices.length === 0 ? (
              <p className="text-center text-[11px] text-slate-400 py-12">فاکتوری برای این ساختمان ثبت نشده است.</p>
            ) : (
              <div className="space-y-2.5 max-h-[175px] overflow-y-auto pr-1">
                {clientInvoices.map((inv) => (
                  <div key={inv.id} className="p-3.5 border border-slate-100 rounded-2xl bg-slate-50/40 flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-800 font-sans">فاکتور #{inv.id}</span>
                        <span className="text-[9px] text-slate-400 font-sans">📅 {inv.date}</span>
                      </div>
                      <span className="text-[11px] font-extrabold text-slate-900 mt-1 block font-sans">{inv.amount.toLocaleString('fa-IR')} ریال</span>
                    </div>

                    <div>
                      {inv.status === 'pending' ? (
                        <button
                          onClick={() => handleOpenPay(inv)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-[10px] cursor-pointer shadow-3xs hover:scale-[1.02] transition-transform"
                        >
                          پرداخت آنلاین شتاب
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-lg text-[9px] font-sans font-black flex items-center gap-1">
                          <CheckSquare size={11} />
                          تسویه شد
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-3 mt-4 text-[9px] text-slate-400 flex justify-between font-sans">
            <span>درگاه مستقیم سداد / پارسیان فعال است</span>
            <span className="text-emerald-600 font-bold">اتصال شتاب برخط</span>
          </div>
        </div>

        {/* 6. CARD: Maintenance Log Book & Photo/Video Gallery (2x2) */}
        <div className="md:col-span-2 row-span-2 bg-white border border-slate-200 p-6 rounded-3xl shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">سوابق فنی و گزارش اقدامات تکنسین</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">جزییات بازدیدهای فصلی، آچارکشی و تنظیمات موتورخانه</p>
              </div>
              <span className="text-[9px] bg-indigo-50 text-indigo-600 px-2 py-1 rounded-lg font-bold">آرشیو مدارک</span>
            </div>

            {clientServices.length === 0 ? (
              <p className="text-center text-[11px] text-slate-400 py-12">گزارش فنی یا قبضی ثبت نشده است.</p>
            ) : (
              <div className="space-y-3.5 max-h-[175px] overflow-y-auto pr-1">
                {clientServices.map((so) => (
                  <div key={so.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/20 space-y-2.5">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <div>
                        <h4 className="font-bold text-slate-800 text-[11px]">
                          {so.type === 'periodic' ? 'بازدید ماهانه دوره منظم' : 'تعمیر خرابی و نوسازی قطعات'}
                        </h4>
                        <span className="text-[9px] text-slate-400 font-sans">مأموریت #{so.id} | تکنسین: {so.technicianName}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-sans font-bold ${
                        so.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {so.status === 'paid' ? 'تسویه شده' : 'پایان فنی'}
                      </span>
                    </div>

                    {so.technicianNotes && (
                      <p className="text-[10px] text-slate-600 leading-relaxed bg-white p-2.5 rounded-xl border border-slate-100 font-medium">
                        {so.technicianNotes}
                      </p>
                    )}

                    {so.usedParts.length > 0 && (
                      <div className="text-[9px] text-slate-500 bg-white p-2 rounded-xl border border-slate-100 font-sans">
                        <strong className="text-slate-800">قطعات تعویض شده:</strong>{' '}
                        {so.usedParts.map(p => `${p.name} (${p.quantity} عدد)`).join('، ')}
                      </div>
                    )}

                    {so.images.length > 0 && (
                      <div className="grid grid-cols-3 gap-1.5 pt-1">
                        <div className="col-span-2 h-20 rounded-xl overflow-hidden border border-slate-200">
                          <img src={so.images[0]} alt="بازدید کابین" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="h-20 rounded-xl bg-slate-900 flex flex-col items-center justify-center text-white relative hover:bg-slate-800 transition-colors cursor-pointer">
                          <Play size={14} className="text-slate-300 animate-pulse" />
                          <span className="text-[8px] text-slate-400 mt-1 font-sans">فیلم تست فنی</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-3 mt-4 text-[9px] text-slate-400">
            <span>حقوق مادی و معنوی متعلق به ساکنان ساختمان است</span>
          </div>
        </div>

        {/* 7. CARD: Support Tickets & Communication Feed (1x2 Tall) */}
        <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3.5">تیکت‌های فعال مجتمع مسکونی</h3>
            
            {clientTickets.length === 0 ? (
              <p className="text-center text-[10px] text-slate-400 py-10">تیکت فعالی ثبت نشده است.</p>
            ) : (
              <div className="space-y-3 max-h-[170px] overflow-y-auto pr-1">
                {clientTickets.map((t) => (
                  <div key={t.id} className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 space-y-1">
                    <div className="flex justify-between items-center">
                      <h4 className="font-extrabold text-slate-800 text-[11px] truncate max-w-[110px]">{t.title}</h4>
                      <span className={`text-[8px] px-1.5 py-0.2 rounded font-bold ${
                        t.status === 'open' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {t.status === 'open' ? 'درحال بررسی' : 'پاسخ داده شد'}
                      </span>
                    </div>
                    <p className="text-[9px] text-slate-500 leading-relaxed line-clamp-2">{t.message}</p>
                    <span className="text-[8px] text-slate-400 font-sans block">{t.date}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-3 mt-3 text-center text-[9px] text-slate-400 font-sans">
            <span>هماهنگی کامل با دفتر مرکزی پشتیبانی</span>
          </div>
        </div>

      </div>
        </>
      )}

      {/* BYPASSED LEGACY BLOCKS */}
      {false && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Outstanding Balance */}
        <div className="bg-white border border-slate-200 p-6 rounded-3xl space-y-2 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">بدهی معوقه (در انتظار پرداخت)</span>
          <div className="flex items-baseline gap-1">
            <span className={`text-xl font-extrabold font-sans ${outstandingBalance > 0 ? 'text-red-600' : 'text-slate-900'}`}>
              {outstandingBalance.toLocaleString('fa-IR')}
            </span>
            <span className="text-[10px] text-slate-400">ریال</span>
          </div>
          <span className="text-[10px] text-slate-400 block font-medium">شامل {outstandingInvoices.length} فاکتور فعال</span>
        </div>

        {/* Contract Status */}
        <div className="bg-white border border-slate-200 p-6 rounded-3xl space-y-2 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">وضعیت پشتیبانی قرارداد</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-slate-900">قرارداد سالانه فعال</span>
          </div>
          {clientContracts.length > 0 && (
            <span className="text-[10px] text-slate-400 block font-sans">خاتمه قرارداد: {clientContracts[0].endDate}</span>
          )}
        </div>

        {/* Action Triggers */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setIsNewRequestOpen(true)}
            className="p-4 bg-rose-600 hover:bg-rose-700 text-white rounded-3xl text-xs font-extrabold flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all text-center shadow-xs hover:scale-[1.02]"
          >
            <AlertOctagon size={16} />
            اعلام خرابی آسانسور
          </button>
          <button
            onClick={() => setIsNewTicketOpen(true)}
            className="p-4 bg-slate-900 hover:bg-slate-800 text-white rounded-3xl text-xs font-extrabold flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all text-center shadow-xs hover:scale-[1.02]"
          >
            <HelpCircle size={16} />
            ارسال تیکت پشتیبانی
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Services & Invoices */}
        <div className="lg:col-span-8 space-y-6">
          {/* Latest Bills / Invoices */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">آخرین فاکتورهای صادر شده</h3>
            {clientInvoices.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-4 font-medium">فاکتوری برای این ساختمان صادر نشده است.</p>
            ) : (
              <div className="space-y-3">
                {clientInvoices.map((inv) => (
                  <div key={inv.id} className="p-4.5 border border-slate-100 rounded-2xl bg-slate-50/30 hover:bg-slate-50/80 transition-all flex items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">فاکتور #{inv.id}</span>
                        <span className="text-[10px] text-slate-400 font-sans">📅 {inv.date}</span>
                      </div>
                      <div className="font-sans font-bold text-slate-800">{inv.amount.toLocaleString('fa-IR')} ریال</div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      {inv.status === 'pending' ? (
                        <button
                          onClick={() => handleOpenPay(inv)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-[11px] cursor-pointer transition-all shadow-2xs"
                        >
                          پرداخت آنلاین
                        </button>
                      ) : (
                        <span className="px-3 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-lg text-[10px] font-sans font-bold flex items-center gap-1">
                          <CheckSquare size={11} />
                          تسویه شده
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Service Reports */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">سوابق و قبوض اخیر خدمات آسانسور</h3>
            {clientServices.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-4 font-medium">سابقه خدماتی ثبت نشده است.</p>
            ) : (
              <div className="space-y-4">
                {clientServices.map((so) => (
                  <div key={so.id} className="p-5 border border-slate-150 rounded-2xl bg-slate-50/50 space-y-3.5 animate-fade-in">
                    <div className="flex items-start justify-between border-b border-slate-100 pb-2.5">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">
                          {so.type === 'periodic' ? 'بازدید و سرویس ماهانه منظم' : 'رفع خرابی و اورهال فنی'}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-sans">تاریخ اجرا: {so.date} | تکنسین: {so.technicianName}</span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-sans font-bold ${
                        so.status === 'paid' ? 'bg-emerald-50 border border-emerald-100 text-emerald-700' : 'bg-amber-50 border border-amber-100 text-amber-700'
                      }`}>
                        {so.status === 'paid' ? 'سرویس تسویه شده' : 'تکمیل شده فنی'}
                      </span>
                    </div>

                    {so.technicianNotes && (
                      <p className="text-xs text-slate-600 leading-relaxed bg-white border border-slate-100 p-3 rounded-xl shadow-3xs">
                        <strong className="text-slate-900 block mb-1">گزارش اقدامات تکنسین:</strong>
                        {so.technicianNotes}
                      </p>
                    )}

                    {/* Conumed parts list inside reports */}
                    {so.usedParts.length > 0 && (
                      <div className="text-[11px] text-slate-500 bg-white border border-slate-100 p-3 rounded-xl shadow-3xs">
                        <strong className="text-slate-900 block mb-1 font-sans">قطعات مصرف شده:</strong>
                        <ul className="list-disc list-inside space-y-0.5">
                          {so.usedParts.map((p, idx) => (
                            <li key={idx} className="font-sans">
                              {p.name} ({p.quantity} عدد)
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Media view for customer */}
                    {so.images.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="h-28 rounded-2xl overflow-hidden border border-slate-200">
                          <img src={so.images[0]} alt="کابین" className="w-full h-full object-cover" />
                        </div>
                        <div className="h-28 rounded-2xl bg-slate-900 flex flex-col items-center justify-center text-white relative hover:bg-slate-800 transition-colors cursor-pointer">
                          <Play size={16} className="text-slate-300 animate-pulse" />
                          <span className="text-[8px] text-slate-400 mt-1 font-sans">ویدئوی عملکرد نهایی</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: Contracts & Support tickets */}
        <div className="lg:col-span-4 space-y-6">
          {/* Active Contract Info */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">قرارداد و بیمه آسانسور</h3>
            {clientContracts.map((c) => (
              <div key={c.id} className="space-y-3">
                <div>
                  <span className="text-[10px] text-slate-400 block font-sans">شماره تاییدیه</span>
                  <span className="text-xs font-mono font-bold text-slate-900">{c.id}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-sans text-slate-500">
                  <div>شروع: {c.startDate}</div>
                  <div>اتمام: {c.endDate}</div>
                </div>
                <div className="border-t border-slate-100 pt-3">
                  <button className="w-full text-center py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                    <Download size={12} />
                    دانلود نسخه چاپی PDF
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Support Tickets status */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">تیکت‌های پشتیبانی دفتر</h3>
            {clientTickets.length === 0 ? (
              <p className="text-center text-[11px] text-slate-400 py-2 font-medium">تیکت فعالی برای این مجتمع مسکونی ثبت نشده است.</p>
            ) : (
              <div className="space-y-3">
                {clientTickets.map((t) => (
                  <div key={t.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/40 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{t.title}</span>
                      <span className={`text-[9px] px-2 py-0.5 rounded-md font-bold ${
                        t.status === 'open' ? 'bg-indigo-50 border border-indigo-100 text-indigo-700' : 'bg-emerald-50 border border-emerald-100 text-emerald-700'
                      }`}>
                        {t.status === 'open' ? 'در حال بررسی' : 'پاسخ داده شده'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{t.message}</p>
                    <span className="text-[9px] text-slate-400 block font-sans">{t.date}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
        </>
      )}

      {/* MODAL 1: PAY INVOICE (STRIPE / ZARINPAL STYLE) */}
      {isPayOpen && selectedPayInvoice && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" id="modal-pay-invoice">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 text-slate-800 animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <CreditCard size={16} className="text-indigo-600" />
                  درگاه پرداخت الکترونیکی شتاب
                </h3>
                <p className="text-[10px] text-slate-400 font-sans mt-0.5">فاکتور شماره #{selectedPayInvoice.id}</p>
              </div>
              <button onClick={() => { setIsPayOpen(false); setSelectedPayInvoice(null); }} className="text-slate-400 hover:text-slate-600 cursor-pointer p-1">
                <X size={16} />
              </button>
            </div>

            <div className="p-3.5 bg-slate-50/80 rounded-2xl mb-4 text-center font-sans">
              <span className="text-[10px] text-slate-400 block uppercase">مبلغ نهایی قابل پرداخت</span>
              <span className="text-base font-extrabold text-slate-900">{selectedPayInvoice.amount.toLocaleString('fa-IR')} ریال</span>
            </div>

            <form onSubmit={handlePaySubmit} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-slate-500 font-bold mb-1.5" htmlFor="card-number-input">شماره کارت ۱۶ رقمی</label>
                <input
                  id="card-number-input"
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full p-2.5 border border-slate-250 rounded-xl text-center font-mono focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/30 transition-all font-bold"
                  placeholder="xxxx xxxx xxxx xxxx"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="block text-slate-500 font-bold mb-1.5" htmlFor="cvv2-input">CVV2</label>
                  <input
                    id="cvv2-input"
                    type="password"
                    value={cvv2}
                    onChange={(e) => setCvv2(e.target.value)}
                    className="w-full p-2.5 border border-slate-250 rounded-xl text-center font-mono focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/30 transition-all font-bold"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-slate-500 font-bold mb-1.5" htmlFor="exp-month-input">تاریخ انقضا</label>
                  <div className="flex gap-1">
                    <input
                      id="exp-month-input"
                      type="text"
                      value={expMonth}
                      onChange={(e) => setExpMonth(e.target.value)}
                      className="w-full p-2.5 border border-slate-250 rounded-xl text-center font-mono focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/30 transition-all font-bold"
                      placeholder="ماه"
                      required
                    />
                    <input
                      id="exp-year-input"
                      type="text"
                      value={expYear}
                      onChange={(e) => setExpYear(e.target.value)}
                      className="w-full p-2.5 border border-slate-250 rounded-xl text-center font-mono focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/30 transition-all font-bold"
                      placeholder="سال"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1.5" htmlFor="pin2-input">رمز دوم پویا (اینترنتی)</label>
                <div className="flex gap-2">
                  <input
                    id="pin2-input"
                    type="password"
                    value={pin2}
                    onChange={(e) => setPin2(e.target.value)}
                    className="flex-1 p-2.5 border border-slate-250 rounded-xl text-center font-mono focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/30 transition-all font-bold"
                    required
                  />
                  <button type="button" className="px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-[10px] font-bold cursor-pointer transition-all">
                    درخواست پیامکی
                  </button>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isPaying}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 text-xs shadow-2xs"
                >
                  {isPaying ? (
                    <span className="animate-pulse">در حال برقراری ارتباط با بانک شتاب...</span>
                  ) : (
                    <>
                      <CheckCircle2 size={13} />
                      تایید و پرداخت آنلاین فاکتور
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => { setIsPayOpen(false); setSelectedPayInvoice(null); }}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold cursor-pointer text-xs transition-colors"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: SUBMIT FAULT REQUEST */}
      {isNewRequestOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" id="modal-submit-fault">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 text-slate-800 animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-black text-rose-600 flex items-center gap-1.5">
                <AlertOctagon size={16} />
                اعلام خرابی اضطراری و درخواست اعزام تکنسین
              </h3>
              <button onClick={() => setIsNewRequestOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer p-1">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleFaultSubmit} className="space-y-4 text-xs">
              <div className="p-4 bg-rose-50 text-rose-800 border border-rose-100 rounded-2xl font-semibold leading-relaxed shadow-3xs">
                ⚠️ <strong>توجه فوری:</strong> درخواست اعلام خرابی به صورت خودکار با بالاترین سطح اهمیت (بحرانی) در کارتابل مسئول دفتر ثبت شده و زنگ هشدار تکنسین آماده‌به‌کار به صدا در خواهد آمد.
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1.5">ساختمان حادثه دیده</label>
                <input
                  type="text"
                  value={activeBld.name}
                  className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-500 font-bold cursor-not-allowed"
                  disabled
                />
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1.5" htmlFor="fault-desc-input">توصیف دقیق مشکل آسانسور (صدای غیرعادی، گیر کردن درب، توقف بین طبقات)</label>
                <textarea
                  id="fault-desc-input"
                  rows={4}
                  value={faultDesc}
                  onChange={(e) => setFaultDesc(e.target.value)}
                  placeholder="مثال: آسانسور در طبقه ۴ متوقف شده و با فشردن هیچ دکمه‌ای حرکت نمی‌کند. درب کابین چند سانت باز مانده است..."
                  className="w-full p-3.5 border border-slate-250 rounded-xl focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/30 transition-all resize-none font-sans leading-relaxed bg-slate-50/30"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-extrabold transition-all cursor-pointer text-center text-xs shadow-2xs"
                >
                  ثبت درخواست اعزام تکنسین (فوری)
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewRequestOpen(false)}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold cursor-pointer text-xs transition-colors"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: SUBMIT SUPPORT TICKET */}
      {isNewTicketOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" id="modal-submit-ticket">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 text-slate-800 animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <HelpCircle size={16} className="text-indigo-600" />
                ارسال تیکت پشتیبانی جدید به دفتر مرکزی
              </h3>
              <button onClick={() => setIsNewTicketOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer p-1">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleTicketSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1.5" htmlFor="tkt-title-input">موضوع تیکت</label>
                <input
                  id="tkt-title-input"
                  type="text"
                  value={tktTitle}
                  onChange={(e) => setTktTitle(e.target.value)}
                  placeholder="مثال: سوال در مورد تمدید بیمه‌نامه آسانسور"
                  className="w-full p-3 border border-slate-250 rounded-xl focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/30 transition-all font-semibold bg-slate-50/30"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1.5" htmlFor="tkt-msg-textarea">شرح پیام شما</label>
                <textarea
                  id="tkt-msg-textarea"
                  rows={4}
                  value={tktMsg}
                  onChange={(e) => setTktMsg(e.target.value)}
                  placeholder="سلام. فاکتور قبلی پرداخت شده است اما هنوز در کارتابل وضعیت آن معلق است..."
                  className="w-full p-3.5 border border-slate-250 rounded-xl focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/30 transition-all resize-none font-sans leading-relaxed bg-slate-50/30"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-all cursor-pointer text-center text-xs shadow-2xs"
                >
                  ارسال تیکت پشتیبانی
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewTicketOpen(false)}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold cursor-pointer text-xs transition-colors"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
