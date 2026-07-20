import React, { useState, useEffect } from 'react';
import { Building, Technician, ServiceOrder, Invoice, Contract, Part, Ticket, Notification } from '../types';
import { AVAILABLE_PARTS } from '../data';
import { DashboardSkeleton, TableSkeleton, CardListSkeleton, MapSkeleton } from './Skeleton';
import { 
  Building2, Users, ClipboardList, CheckSquare, DollarSign, Clock, MapPin, 
  FileText, Plus, Bell, Eye, CheckCircle2, AlertTriangle, Play, X, User, Shield, HelpCircle, Activity, Heart, ArrowUpRight, Cpu, Sliders,
  Search, Printer, Maximize2
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar
} from 'recharts';
import { motion } from 'motion/react';

interface OfficePanelProps {
  buildings: Building[];
  technicians: Technician[];
  serviceOrders: ServiceOrder[];
  invoices: Invoice[];
  contracts: Contract[];
  tickets: Ticket[];
  notifications: Notification[];
  onCreateService: (order: Omit<ServiceOrder, 'id' | 'status' | 'usedParts' | 'serviceCost' | 'images'>) => void;
  onApproveService: (id: string, serviceCost: number, parts: Part[]) => void;
  onAddBuilding: (b: Omit<Building, 'id'>) => void;
  onUpdateBuildingStatus?: (buildingId: string, status: 'active' | 'warning' | 'inactive') => void;
  onUpdateBuildingZone?: (buildingId: string, zone: string) => void;
  onDispatchAutoReminders?: () => void;
}

export default function OfficePanel({
  buildings,
  technicians,
  serviceOrders,
  invoices,
  contracts,
  tickets,
  notifications,
  onCreateService,
  onApproveService,
  onAddBuilding,
  onUpdateBuildingStatus,
  onUpdateBuildingZone,
  onDispatchAutoReminders
}: OfficePanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'buildings' | 'technicians' | 'invoices' | 'contracts' | 'map'>('dashboard');
  const [isLoadingSubTab, setIsLoadingSubTab] = useState(false);

  useEffect(() => {
    setIsLoadingSubTab(true);
    const timer = setTimeout(() => {
      setIsLoadingSubTab(false);
    }, 300); // Quick elegant loading transition for sub-tabs
    return () => clearTimeout(timer);
  }, [activeSubTab]);
  
  // Custom smart search states
  const [searchQuery, setSearchQuery] = useState('');
  
  // Fullscreen states
  const [isDashboardFullscreen, setIsDashboardFullscreen] = useState(false);
  const [isMapFullscreen, setIsMapFullscreen] = useState(false);
  
  // Print PDF modal state
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printType, setPrintType] = useState<'invoices' | 'reports'>('invoices');

  // Column Visibility States for Tables
  const [bldColVisible, setBldColVisible] = useState({
    customerName: true,
    elevatorType: true,
    lastServiceDate: true,
    nextServiceDate: true,
    address: false, // Default address to false on smaller screens / initially to keep table compact
    status: true,
  });

  const [invColVisible, setInvColVisible] = useState({
    id: true,
    buildingName: true,
    customerName: true,
    amount: true,
    date: true,
    dueDate: false, // Default due date to false initially to keep table compact
    status: true,
  });

  const [showBldColManager, setShowBldColManager] = useState(false);
  const [showInvColManager, setShowInvColManager] = useState(false);

  // Universal Smart Search Filtering Logic
  const filteredBuildings = buildings.filter(b => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      b.name.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      (b.address && b.address.toLowerCase().includes(q)) ||
      (b.zone && b.zone.toLowerCase().includes(q)) ||
      b.lastServiceDate.includes(q) ||
      b.nextServiceDate.includes(q) ||
      b.elevatorType.toLowerCase().includes(q) ||
      (b.status === 'active' && (q.includes('فعال') || q.includes('کار') || q.includes('نرمال') || q.includes('عادی') || q.includes('active'))) ||
      (b.status === 'warning' && (q.includes('سرویس') || q.includes('هشدار') || q.includes('warning'))) ||
      (b.status === 'inactive' && (q.includes('غیرفعال') || q.includes('قطعه') || q.includes('متوقف') || q.includes('inactive')))
    );
  });

  const filteredOrders = serviceOrders.filter(so => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const bName = so.buildingName || '';
    const desc = so.description || '';
    return (
      bName.toLowerCase().includes(q) ||
      desc.toLowerCase().includes(q) ||
      so.date.includes(q) ||
      (so.status === 'assigned' && (q.includes('ارجاع') || q.includes('assigned'))) ||
      (so.status === 'in_progress' && (q.includes('خدمت') || q.includes('جریان') || q.includes('progress'))) ||
      (so.status === 'completed_by_tech' && (q.includes('تکنسین') || q.includes('تایید') || q.includes('قبض')))
    );
  });

  const filteredInvoices = invoices.filter(inv => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const bName = inv.buildingName || '';
    const cName = inv.customerName || '';
    return (
      bName.toLowerCase().includes(q) ||
      cName.toLowerCase().includes(q) ||
      inv.date.includes(q) ||
      inv.id.toLowerCase().includes(q) ||
      (inv.status === 'paid' && (q.includes('پرداخت') || q.includes('تسویه') || q.includes('paid'))) ||
      (inv.status === 'pending' && (q.includes('معلق') || q.includes('بدهکار') || q.includes('pending')))
    );
  });

  // Modals state
  const [isNewServiceOpen, setIsNewServiceOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [selectedReviewOrder, setSelectedReviewOrder] = useState<ServiceOrder | null>(null);
  
  // New service form fields
  const [newBldId, setNewBldId] = useState('');
  const [newTechId, setNewTechId] = useState('');
  const [newType, setNewType] = useState<'periodic' | 'emergency' | 'repair'>('periodic');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [newDesc, setNewDesc] = useState('');

  // New building form fields
  const [isNewBldOpen, setIsNewBldOpen] = useState(false);
  const [bldName, setBldName] = useState('');
  const [bldAddress, setBldAddress] = useState('');
  const [bldCust, setBldCust] = useState('');
  const [bldPhone, setBldPhone] = useState('');
  const [bldElevator, setBldElevator] = useState('کششی گیرلس');
  const [bldFloors, setBldFloors] = useState(5);

  // Review fields
  const [reviewCost, setReviewCost] = useState(650000);
  const [reviewParts, setReviewParts] = useState<Part[]>([]);

  // Suggest parts based on description and type
  const getSuggestedParts = (description: string, type: string) => {
    const desc = description.toLowerCase();
    const suggestions: typeof AVAILABLE_PARTS = [];
    
    // Core recommendation logic based on keywords
    if (desc.includes('درب') || desc.includes('فتوسل') || desc.includes('چشمی') || desc.includes('پرده') || desc.includes('فتوسل پرده')) {
      const part = AVAILABLE_PARTS.find(p => p.id === 'p-7'); // فتوسل پرده‌ای وگا
      const part2 = AVAILABLE_PARTS.find(p => p.id === 'p-1'); // دیکتاتور درب آسانسور اونسا
      const part3 = AVAILABLE_PARTS.find(p => p.id === 'p-8'); // فنر درب آسانسور خارجی
      if (part) suggestions.push(part);
      if (part2) suggestions.push(part2);
      if (part3) suggestions.push(part3);
    }
    if (desc.includes('سیم') || desc.includes('بکسل') || desc.includes('ریلاژ') || desc.includes('روغن') || desc.includes('ریل') || desc.includes('روغنکاری')) {
      const part = AVAILABLE_PARTS.find(p => p.id === 'p-3'); // روغن ریل بهران
      const part2 = AVAILABLE_PARTS.find(p => p.id === 'p-2'); // سیم بکسل گوستاولف
      if (part) suggestions.push(part);
      if (part2) suggestions.push(part2);
    }
    if (desc.includes('لرزش') || desc.includes('کابین') || desc.includes('صدای کابین') || desc.includes('کفشک')) {
      const part = AVAILABLE_PARTS.find(p => p.id === 'p-5'); // کفشک کابین T9
      const part2 = AVAILABLE_PARTS.find(p => p.id === 'p-3'); // روغن ریل بهران
      if (part) suggestions.push(part);
      if (part2) suggestions.push(part2);
    }
    if (desc.includes('دکمه') || desc.includes('شستی') || desc.includes('احضار') || desc.includes('چراغ') || desc.includes('برد') || desc.includes('برد الکترونیکی')) {
      const part = AVAILABLE_PARTS.find(p => p.id === 'p-6'); // برد درب اتوماتیک سلکوم
      const part2 = AVAILABLE_PARTS.find(p => p.id === 'p-4'); // مگنت درب شهاب
      if (part) suggestions.push(part);
      if (part2) suggestions.push(part2);
    }

    // Default general suggestions if description is too short or doesn't match
    if (suggestions.length === 0) {
      if (type === 'periodic') {
        const part = AVAILABLE_PARTS.find(p => p.id === 'p-3'); // روغن ریل ۱ لیتری بهران
        const part2 = AVAILABLE_PARTS.find(p => p.id === 'p-8'); // فنر درب آسانسور خارجی
        if (part) suggestions.push(part);
        if (part2) suggestions.push(part2);
      } else {
        const part = AVAILABLE_PARTS.find(p => p.id === 'p-1'); // دیکتاتور درب آسانسور اونسا
        const part2 = AVAILABLE_PARTS.find(p => p.id === 'p-5'); // کفشک کابین T9
        if (part) suggestions.push(part);
        if (part2) suggestions.push(part2);
      }
    }
    
    // Simulate real stock levels
    const mockStock: Record<string, number> = {
      'p-1': 14,
      'p-2': 85,
      'p-3': 40,
      'p-4': 4,
      'p-5': 18,
      'p-6': 2,
      'p-7': 9,
      'p-8': 50
    };

    return suggestions.map(s => ({
      ...s,
      stock: mockStock[s.id] || 10
    }));
  };

  // Derived stats
  const totalServicesToday = serviceOrders.filter(so => so.date.includes('۰۴/۰۵') || so.date.includes('۱۴۰۵/۰۴/۰۵')).length;
  const completedServicesToday = serviceOrders.filter(so => (so.status === 'completed_by_tech' || so.status === 'approved' || so.status === 'paid') && (so.date.includes('۰۴/۰۵') || so.date.includes('۱۴۰۵/۰۴/۰۵'))).length;
  const pendingServicesToday = serviceOrders.filter(so => so.status === 'assigned' || so.status === 'in_progress').length;
  const unapprovedReportsCount = serviceOrders.filter(so => so.status === 'completed_by_tech').length;
  
  const totalRevenue = invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0);
  const totalOutstanding = invoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.amount, 0);

  // Handle new service submit
  const handleCreateServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBldId || !newTechId || !newDesc) return;
    
    const bld = buildings.find(b => b.id === newBldId);
    const tech = technicians.find(t => t.id === newTechId);
    
    if (bld && tech) {
      onCreateService({
        buildingId: bld.id,
        buildingName: bld.name,
        customerName: bld.customerName,
        technicianId: tech.id,
        technicianName: tech.name,
        type: newType,
        priority: newPriority,
        description: newDesc,
        date: '۱۴۰۵/۰۴/۰۵',
      });
      setIsNewServiceOpen(false);
      // Reset form
      setNewBldId('');
      setNewTechId('');
      setNewDesc('');
    }
  };

  // Handle new building submit
  const handleCreateBuildingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bldName || !bldAddress || !bldCust || !bldPhone) return;

    onAddBuilding({
      name: bldName,
      address: bldAddress,
      customerName: bldCust,
      customerPhone: bldPhone,
      elevatorType: bldElevator,
      floors: Number(bldFloors),
      lastServiceDate: '۱۴۰۵/۰۴/۰۵',
      nextServiceDate: '۱۴۰۵/۰۵/۰۵',
      status: 'active'
    });

    setIsNewBldOpen(false);
    setBldName('');
    setBldAddress('');
    setBldCust('');
    setBldPhone('');
  };

  const handleOpenReview = (order: ServiceOrder) => {
    setSelectedReviewOrder(order);
    setReviewCost(order.serviceCost || 650000);
    setReviewParts([...order.usedParts]);
    setIsReviewOpen(true);
  };

  const handleApproveSubmit = () => {
    if (selectedReviewOrder) {
      onApproveService(selectedReviewOrder.id, reviewCost, reviewParts);
      setIsReviewOpen(false);
      setSelectedReviewOrder(null);
    }
  };

  const addPartToReview = (partId: string) => {
    const origPart = AVAILABLE_PARTS.find(p => p.id === partId);
    if (origPart) {
      const exists = reviewParts.find(p => p.id === partId);
      if (exists) {
        setReviewParts(reviewParts.map(p => p.id === partId ? { ...p, quantity: p.quantity + 1 } : p));
      } else {
        setReviewParts([...reviewParts, { id: origPart.id, name: origPart.name, price: origPart.price, quantity: 1 }]);
      }
    }
  };

  const removePartFromReview = (partId: string) => {
    setReviewParts(reviewParts.filter(p => p.id !== partId));
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with quick stats (Only shown on sub-tabs) */}
      {activeSubTab !== 'dashboard' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
          <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">سرویس‌های امروز</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-black text-indigo-600 font-sans">{totalServicesToday}</span>
                <span className="text-[10px] text-slate-400 font-sans">عدد</span>
              </div>
            </div>
            <div className="flex items-center text-emerald-500 text-[10px] font-bold mt-2">
              <span>+۱۲٪ از دیروز</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">قبض‌های تایید نشده</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-black text-amber-500 font-sans">{unapprovedReportsCount}</span>
                {unapprovedReportsCount > 0 && (
                  <span className="px-1.5 py-0.5 bg-amber-50 border border-amber-100 text-amber-700 text-[9px] rounded-lg font-semibold animate-pulse mr-1">نیازمند بررسی</span>
                )}
              </div>
            </div>
            <div className="text-[10px] text-slate-500 underline cursor-pointer mt-2" onClick={() => setActiveSubTab('dashboard')}>
              مشاهده لیست انتظار
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">درآمد ماهانه (وصول شده)</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-black text-slate-900 font-sans">{(totalRevenue / 10000).toLocaleString('fa-IR')}</span>
                <span className="text-[10px] text-slate-400 font-sans">هزار تومان</span>
              </div>
            </div>
            <div className="flex items-center text-emerald-500 text-[10px] font-bold mt-2">
              <span>در محدوده هدف</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">مانده مطالبات (معوقه)</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-black text-slate-900 font-sans">{(totalOutstanding / 10000).toLocaleString('fa-IR')}</span>
                <span className="text-[10px] text-slate-400 font-sans">هزار تومان</span>
              </div>
            </div>
            <div className="text-[10px] text-slate-500 mt-2">
              بروزرسانی زنده حساب‌ها
            </div>
          </div>
        </div>
      )}

      {/* Universal Smart Search Bar */}
      <div className="bg-white border border-slate-200 p-4.5 rounded-3xl shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 animate-fade-in">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-slate-400">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="جستجوی هوشمند در کل پنل (بر اساس نام ساختمان، نام مشتری، تاریخ، وضعیت، شماره فاکتور و ...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-11 py-3 bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-2xl text-xs outline-none transition-all text-slate-900 font-sans"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 left-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors p-1"
            >
              <X size={14} />
            </button>
          )}
        </div>
        
        {/* Real-time search matches info & Quick filters */}
        <div className="flex flex-wrap items-center gap-2">
          {searchQuery && (
            <span className="text-[10px] bg-indigo-50 border border-indigo-100/50 text-indigo-700 px-3 py-2 rounded-xl font-bold font-sans">
              یافته‌ها: {filteredBuildings.length} ساختمان | {filteredOrders.length} سفارش | {filteredInvoices.length} فاکتور
            </span>
          )}
          
          <div className="flex items-center gap-1.5 text-[10px]">
            <span className="text-slate-400 font-bold ml-1 hidden lg:inline">فیلترهای سریع:</span>
            <button
              onClick={() => setSearchQuery(searchQuery === 'عادی' ? '' : 'عادی')}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-all cursor-pointer ${
                searchQuery === 'عادی' 
                  ? 'bg-emerald-600 text-white border-emerald-600' 
                  : 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100/80'
              }`}
            >
              🟢 فعال
            </button>
            <button
              onClick={() => setSearchQuery(searchQuery === 'هشدار' ? '' : 'هشدار')}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-all cursor-pointer ${
                searchQuery === 'هشدار' 
                  ? 'bg-amber-500 text-white border-amber-500' 
                  : 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100/80'
              }`}
            >
              🟡 نیاز به سرویس
            </button>
            <button
              onClick={() => setSearchQuery(searchQuery === 'متوقف' ? '' : 'متوقف')}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-all cursor-pointer ${
                searchQuery === 'متوقف' 
                  ? 'bg-rose-600 text-white border-rose-600' 
                  : 'bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100/80'
              }`}
            >
              🔴 متوقف
            </button>
            <button
              onClick={() => setSearchQuery(searchQuery === 'pending' ? '' : 'pending')}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-all cursor-pointer font-sans ${
                searchQuery === 'pending' 
                  ? 'bg-red-600 text-white border-red-600' 
                  : 'bg-red-50 text-red-700 border-red-100 hover:bg-red-100/80'
              }`}
            >
              💸 معلق
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Navigation Tab bar */}
        <div className="border-b border-slate-100 p-5 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'dashboard', label: 'داشبورد نظارتی', icon: ClipboardList },
              { id: 'buildings', label: 'مدیریت ساختمان‌ها', icon: Building2 },
              { id: 'technicians', label: 'تکنسین‌ها و GPS', icon: Users },
              { id: 'invoices', label: 'فاکتورها و تسویه', icon: FileText },
              { id: 'contracts', label: 'قراردادهای سالانه', icon: CheckSquare },
              { id: 'map', label: 'نقشه پراکندگی شهری', icon: MapPin }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeSubTab === tab.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setIsNewBldOpen(true)}
              className="px-3.5 py-2 bg-white border border-slate-200 hover:border-indigo-600 hover:text-indigo-600 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Plus size={13} />
              ثبت ساختمان جدید
            </button>
            <button
              onClick={() => setIsNewServiceOpen(true)}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
            >
              <Plus size={13} />
              ارجاع سرویس جدید
            </button>
          </div>
        </div>

        {/* Dynamic Inner Tab Content */}
        <div className="p-6">
          {isLoadingSubTab ? (
            <div>
              {activeSubTab === 'dashboard' && <DashboardSkeleton />}
              {activeSubTab === 'buildings' && <TableSkeleton rows={6} cols={5} />}
              {activeSubTab === 'technicians' && <CardListSkeleton count={4} />}
              {activeSubTab === 'invoices' && <TableSkeleton rows={5} cols={5} />}
              {activeSubTab === 'contracts' && <TableSkeleton rows={5} cols={4} />}
              {activeSubTab === 'map' && <MapSkeleton />}
            </div>
          ) : (
            <>
              {/* 1. DASHBOARD (Bento Grid Layout) */}
              {activeSubTab === 'dashboard' && (
            <div className="space-y-6 animate-fade-in">
              {/* Alert for unapproved technician reports */}
              {serviceOrders.some(so => so.status === 'completed_by_tech') && (
                <div className="p-4 bg-amber-50/80 border border-amber-200/60 rounded-2xl flex items-start justify-between">
                  <div className="flex gap-2.5">
                    <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={18} />
                    <div>
                      <h4 className="text-xs font-bold text-amber-900">گزارش‌های فنی در انتظار تایید مسئول دفتر</h4>
                      <p className="text-[11px] text-amber-700 mt-0.5">
                        تکنسین‌ها سرویس‌های مربوطه را به اتمام رسانده و قطعات و امضای مشتری را ثبت کرده‌اند. جهت صدور خودکار فاکتور باید مدارک را تایید کنید.
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-2.5 py-1 rounded-xl font-semibold font-sans">{unapprovedReportsCount} قبض جدید</span>
                </div>
              )}

              {/* LIVE ELEVATOR HEALTH MONITORING DASHBOARD */}
              <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 space-y-4 shadow-xl">
                <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-3 border-b border-slate-800/80 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                      <h3 className="text-sm font-black text-slate-100">سامانه پایش هوشمند زنده و سلامت آسانسورها (Telemetry Feed)</h3>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">مشاهده آنی وضعیت فنی، حسگرها، چاهک و موتورخانه پروژه‌های تحت قرارداد</p>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={onDispatchAutoReminders}
                      className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                    >
                      <Bell size={11} className="animate-bounce" />
                      صدور هوشمند یادآوری‌ها
                    </button>

                    <button
                      onClick={() => {
                        setPrintType('reports');
                        setIsPrintModalOpen(true);
                      }}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Printer size={12} className="text-slate-300" />
                      خروجی PDF گزارش عملکرد
                    </button>

                    <button
                      onClick={() => setIsDashboardFullscreen(true)}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Maximize2 size={12} className="text-slate-300" />
                      تمام‌صفحه زنده
                    </button>

                    <div className="flex gap-3 text-[9px] font-bold text-slate-300 bg-slate-800/60 p-1.5 rounded-xl border border-slate-700/50">
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span>در حال کار: {buildings.filter(b => b.status === 'active').length}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        <span>نیاز به سرویس: {buildings.filter(b => b.status === 'warning').length}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-rose-500" />
                        <span>در انتظار قطعه: {buildings.filter(b => b.status === 'inactive').length}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {buildings.map((b) => {
                    const isWorking = b.status === 'active';
                    const isWarning = b.status === 'warning';
                    const isInactive = b.status === 'inactive';
                    
                    let statusLabel = '';
                    let statusColor = '';
                    let statusBg = '';
                    let statusBorder = '';
                    let StatusIcon = Activity;
                    
                    if (isWorking) {
                      statusLabel = 'در حال کار (نرمال)';
                      statusColor = 'text-emerald-400';
                      statusBg = 'bg-emerald-500/5';
                      statusBorder = 'border-emerald-500/10';
                      StatusIcon = CheckCircle2;
                    } else if (isWarning) {
                      statusLabel = 'نیاز به سرویس فنی';
                      statusColor = 'text-amber-400';
                      statusBg = 'bg-amber-500/5';
                      statusBorder = 'border-amber-500/10';
                      StatusIcon = Clock;
                    } else {
                      statusLabel = 'در انتظار قطعه (متوقف)';
                      statusColor = 'text-rose-400';
                      statusBg = 'bg-rose-500/5';
                      statusBorder = 'border-rose-500/10';
                      StatusIcon = AlertTriangle;
                    }

                    return (
                      <motion.div 
                        key={b.id} 
                        whileHover={{ y: -3, scale: 1.015 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        className={`p-4 rounded-2xl border ${statusBorder} ${statusBg} flex flex-col justify-between space-y-3 cursor-pointer`}
                      >
                        <div className="space-y-1">
                          <div className="flex justify-between items-start gap-1">
                            <h4 className="font-extrabold text-[11px] text-slate-100 truncate max-w-[100px]" title={b.name}>{b.name}</h4>
                            <span className={`p-1 rounded-lg bg-slate-800 text-slate-400 ${statusColor}`}>
                              <StatusIcon size={11} className={isWorking ? 'animate-pulse' : ''} />
                            </span>
                          </div>
                          <p className="text-[9px] text-slate-400 font-sans">{b.elevatorType} | {b.floors} طبقه</p>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              isWorking ? 'bg-emerald-400 animate-ping' :
                              isWarning ? 'bg-amber-400 animate-pulse' : 'bg-rose-400 animate-pulse'
                            }`} />
                            <span className={`text-[9px] font-black ${statusColor}`}>{statusLabel}</span>
                          </div>
                          
                          <div className="text-[8px] text-slate-400 flex flex-col gap-0.5">
                            <span>📅 سرویس قبلی: {b.lastServiceDate}</span>
                            <span>📅 سررسید بعدی: {b.nextServiceDate}</span>
                          </div>
                        </div>

                        <div className="border-t border-slate-800/80 pt-2.5 flex items-center justify-between gap-1.5 text-[9px] font-bold">
                          <button
                            type="button"
                            onClick={() => {
                              setNewBldId(b.id);
                              setNewType(isWarning ? 'periodic' : isInactive ? 'repair' : 'periodic');
                              setNewPriority(isInactive ? 'high' : 'medium');
                              setIsNewServiceOpen(true);
                            }}
                            className="flex-1 py-1 bg-slate-850 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg text-center cursor-pointer transition-colors border border-slate-800"
                          >
                            {isInactive ? 'سفارش قطعه' : 'اعزام سریع'}
                          </button>
                          
                          {/* Quick status selector */}
                          <select
                            value={b.status}
                            onChange={(e) => {
                              if (onUpdateBuildingStatus) {
                                onUpdateBuildingStatus(b.id, e.target.value as any);
                              }
                            }}
                            className="bg-slate-800 border-none text-slate-300 text-[8px] p-1 rounded-md focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                            title="تغییر شبیه‌سازی وضعیت"
                          >
                            <option value="active">🟢</option>
                            <option value="warning">🟡</option>
                            <option value="inactive">🔴</option>
                          </select>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* 1. CARD: Today's Services (1x1) */}
                <motion.div 
                  whileHover={{ y: -5, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200 p-5 rounded-3xl shadow-xs flex flex-col justify-between cursor-pointer group hover:border-indigo-200 hover:shadow-sm transition-all duration-300"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">سرویس‌های امروز</span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-4xl font-extrabold text-indigo-600 font-sans">{totalServicesToday}</span>
                        <span className="text-xs text-slate-400 font-sans font-bold">مأموریت</span>
                      </div>
                    </div>
                    <span className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                      <ClipboardList size={18} />
                    </span>
                  </div>
                  <div className="border-t border-slate-100 pt-3 flex justify-between text-[10px] text-slate-500 font-sans">
                    <span className="font-medium">انجام شده: {completedServicesToday}</span>
                    <span className="font-medium text-amber-600">در جریان: {pendingServicesToday}</span>
                  </div>
                </motion.div>

                {/* 2. CARD: Unapproved Reports / Action Required (1x1) */}
                <motion.div 
                  whileHover={{ y: -5, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200 p-5 rounded-3xl shadow-xs flex flex-col justify-between cursor-pointer group hover:border-amber-200 hover:shadow-sm transition-all duration-300"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">مدارک فنی معلق</span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-4xl font-extrabold text-amber-500 font-sans">{unapprovedReportsCount}</span>
                        <span className="text-xs text-slate-400 font-sans font-bold">گزارش</span>
                      </div>
                    </div>
                    <span className={`p-2.5 rounded-2xl transition-colors duration-300 ${
                      unapprovedReportsCount > 0 
                        ? 'bg-amber-50 text-amber-600 group-hover:bg-amber-500 group-hover:text-white animate-pulse' 
                        : 'bg-slate-100 text-slate-400'
                    }`}>
                      <FileText size={18} />
                    </span>
                  </div>
                  <div className="border-t border-slate-100 pt-3 text-[10px] text-slate-500">
                    {unapprovedReportsCount > 0 
                      ? "⚠️ نیازمند بررسی و تایید جهت صدور فاکتور" 
                      : "✓ تمامی مأموریت‌ها تایید و ثبت شده‌اند"}
                  </div>
                </motion.div>

                {/* 3. CARD: Elevator Health Progress Ring Widget (1x1) - EXPLICITLY REQUESTED */}
                <motion.div 
                  whileHover={{ y: -5, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200 p-5 rounded-3xl shadow-xs flex flex-col justify-between cursor-pointer group hover:border-emerald-200 hover:shadow-sm transition-all duration-300"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">سلامت ناوگان آسانسورها</span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-4xl font-extrabold text-emerald-600 font-sans">۹۴</span>
                        <span className="text-xs text-emerald-500 font-sans font-bold">٪</span>
                      </div>
                    </div>
                    
                    {/* Graphical SVG Progress Ring Indicator */}
                    <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                      <svg className="w-12 h-12 transform -rotate-90">
                        {/* Background track circle */}
                        <circle
                          cx="24"
                          cy="24"
                          r="18"
                          className="stroke-slate-100 fill-none"
                          strokeWidth="3.5"
                        />
                        {/* Interactive dynamic indicator circle */}
                        <motion.circle
                          cx="24"
                          cy="24"
                          r="18"
                          className="stroke-emerald-500 fill-none"
                          strokeWidth="3.5"
                          strokeDasharray={2 * Math.PI * 18}
                          initial={{ strokeDashoffset: 2 * Math.PI * 18 }}
                          animate={{ strokeDashoffset: (2 * Math.PI * 18) * (1 - 0.94) }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                        />
                      </svg>
                      <span className="absolute text-[9px] font-sans font-extrabold text-emerald-600">۹۴٪</span>
                    </div>
                  </div>
                  <div className="border-t border-slate-100 pt-3 flex justify-between text-[10px] text-slate-500 font-sans">
                    <span>۱۷ ساختمان نرمال</span>
                    <span className="text-amber-500">۱ مورد نیازمند بازدید</span>
                  </div>
                </motion.div>

                {/* 4. CARD: Monthly Revenue & Debts (1x1 or 2x1) */}
                <motion.div 
                  whileHover={{ y: -5, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200 p-5 rounded-3xl shadow-xs flex flex-col justify-between cursor-pointer group hover:border-slate-300 hover:shadow-sm transition-all duration-300"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">وصولی ماه جاری</span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-xl font-black text-slate-900 font-sans">{(totalRevenue / 10000).toLocaleString('fa-IR')}</span>
                        <span className="text-[9px] text-slate-400 font-sans font-bold">هزار تومان</span>
                      </div>
                    </div>
                    <span className="p-2.5 bg-slate-100 text-slate-600 rounded-2xl group-hover:bg-slate-900 group-hover:text-white transition-colors duration-300">
                      <DollarSign size={18} />
                    </span>
                  </div>
                  <div className="border-t border-slate-100 pt-3 flex justify-between text-[10px] text-slate-500">
                    <span>مطالبات: {(totalOutstanding / 10000).toLocaleString('fa-IR')} ه.ت</span>
                    <span className="text-emerald-500">نرخ وصول: ۷۴٪</span>
                  </div>
                </motion.div>

                {/* 5. BENTO BLOCK: Interactive Recharts Performance Charts (2x2) - EXPLICITLY REQUESTED */}
                <motion.div 
                  whileHover={{ y: -5, scale: 1.01 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  className="lg:col-span-2 lg:row-span-2 bg-white border border-slate-200 p-6 rounded-3xl shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">نمودار کارایی و تحلیل سرویس‌دهی</h3>
                        <p className="text-[10px] text-slate-400 mt-0.5">تفکیک سرویس‌های ماهانه، اضطراری و پروژه‌های تعمیراتی</p>
                      </div>
                      <span className="text-[9px] bg-indigo-50 text-indigo-700 px-2 py-1 rounded-lg font-bold font-sans">تیرماه ۱۴۰۵</span>
                    </div>

                    <div className="h-56 w-full text-xs font-sans">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={[
                            { name: 'بهمن', 'دوره‌ای': 24, 'اضطراری': 5, 'تعمیرات': 12 },
                            { name: 'اسفند', 'دوره‌ای': 28, 'اضطراری': 8, 'تعمیرات': 15 },
                            { name: 'فروردین', 'دوره‌ای': 18, 'اضطراری': 12, 'تعمیرات': 8 },
                            { name: 'اردیبهشت', 'دوره‌ای': 32, 'اضطراری': 4, 'تعمیرات': 10 },
                            { name: 'خرداد', 'دوره‌ای': 35, 'اضطراری': 6, 'تعمیرات': 14 },
                            { name: 'تیر', 'دوره‌ای': 40, 'اضطراری': 3, 'تعمیرات': 18 },
                          ]}
                          margin={{ top: 5, right: 0, left: -25, bottom: 5 }}
                        >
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
                          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                          <Bar dataKey="دوره‌ای" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="تعمیرات" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="اضطراری" fill="#ef4444" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-4 flex items-center justify-between text-[10px] text-slate-500">
                    <span className="flex items-center gap-1"><Activity size={12} className="text-indigo-600" /> میانگین زمان رفع خرابی: ۳۴ دقیقه</span>
                    <span className="text-indigo-600 font-bold">راندمان مأموریت: ۹۶٪</span>
                  </div>
                </motion.div>

                {/* 6. BENTO BLOCK: Building Management & Active Service Orders (2x2) - CATEGORIZATION */}
                <motion.div 
                  whileHover={{ y: -5, scale: 1.01 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  className="lg:col-span-2 lg:row-span-2 bg-white border border-slate-200 p-6 rounded-3xl shadow-xs flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">مدیریت ساختمان‌ها و سفارشات در جریان</h3>
                        <p className="text-[10px] text-slate-400 mt-0.5">نمای لحظه‌ای مأموریت‌های روزانه با اولویت بالا</p>
                      </div>
                      <span className="text-[10px] font-sans font-extrabold text-slate-400">آخرین تراکنش‌ها ({filteredOrders.length})</span>
                    </div>

                    <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                      {filteredOrders.map((order) => (
                        <div key={order.id} className="p-3.5 rounded-2xl border border-slate-150 bg-slate-50/20 hover:bg-slate-50/70 transition-all flex flex-col justify-between md:flex-row md:items-center gap-2 hover:shadow-3xs">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-slate-900">{order.buildingName}</span>
                              <span className={`text-[9px] px-2 py-0.2 rounded-full font-bold ${
                                order.type === 'emergency' ? 'bg-red-50 text-red-700 border border-red-100 animate-pulse' :
                                order.type === 'repair' ? 'bg-orange-50 text-orange-700 border border-orange-100' :
                                'bg-slate-100 text-slate-700'
                              }`}>
                                {order.type === 'emergency' ? 'اضطراری' :
                                 order.type === 'repair' ? 'تعمیرات' : 'دوره‌ای'}
                              </span>
                              {order.priority === 'critical' && (
                                <span className="text-[9px] bg-red-600 text-white px-1.5 py-0.2 rounded font-semibold font-sans">بحرانی</span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-500 line-clamp-1">{order.description}</p>
                          </div>

                          <div className="flex items-center gap-2 self-end md:self-center">
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-sans font-bold ${
                              order.status === 'assigned' ? 'bg-blue-50 text-blue-700 border border-blue-150' :
                              order.status === 'in_progress' ? 'bg-amber-50 text-amber-700 border border-amber-150 animate-pulse' :
                              order.status === 'completed_by_tech' ? 'bg-purple-50 text-purple-700 border border-purple-150 font-bold' :
                              'bg-emerald-50 text-emerald-700'
                            }`}>
                              {order.status === 'assigned' ? 'ارجاع شده' :
                               order.status === 'in_progress' ? 'در خدمت' :
                               order.status === 'completed_by_tech' ? 'منتظر تایید' : 'پایان'}
                            </span>

                            {order.status === 'completed_by_tech' && (
                              <button
                                onClick={() => handleOpenReview(order)}
                                className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[9px] font-bold rounded-lg flex items-center gap-0.5 cursor-pointer transition-all shadow-3xs"
                              >
                                <CheckCircle2 size={10} />
                                بررسی
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 flex justify-between text-[10px]">
                    <button 
                      onClick={() => setActiveSubTab('buildings')} 
                      className="text-indigo-600 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      ثبت ساختمان یا تغییر ردیف‌های فعال <ArrowUpRight size={12} />
                    </button>
                  </div>
                </motion.div>

                {/* 7. CARD: Technicians Status (1x2 Tall or fits as 1x1) */}
                <motion.div 
                  whileHover={{ y: -5, scale: 1.01 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  className="bg-white border border-slate-200 p-5 rounded-3xl shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">وضعیت برخط تکنسین‌ها</h3>
                    <div className="space-y-3.5 max-h-[160px] overflow-y-auto pr-1">
                      {technicians.map((tech) => (
                        <div key={tech.id} className="flex items-center justify-between pb-2 border-b border-slate-100 last:border-0 last:pb-0">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{tech.avatar}</span>
                            <div>
                              <h4 className="text-[11px] font-bold text-slate-900">{tech.name}</h4>
                              <p className="text-[9px] text-slate-400 font-sans">{tech.specialty}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 font-sans">
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              tech.status === 'online' ? 'bg-emerald-500 animate-pulse' :
                              tech.status === 'busy' ? 'bg-amber-500' : 'bg-slate-300'
                            }`} />
                            <span className="text-[9px] font-bold text-slate-500">
                              {tech.status === 'online' ? 'آماده‌به‌کار' :
                               tech.status === 'busy' ? 'در مأموریت' : 'آفلاین'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 mt-3">
                    <button 
                      onClick={() => setActiveSubTab('technicians')}
                      className="w-full text-center py-2 border border-slate-200 hover:border-indigo-600 text-[9px] font-bold text-slate-600 hover:text-indigo-600 rounded-xl bg-slate-50/50 hover:bg-white transition-all cursor-pointer shadow-3xs"
                    >
                      مشاهده زنده روی نقشه GPS جی‌پی‌اس
                    </button>
                  </div>
                </motion.div>

                {/* 8. CARD: Notifications & System Activity (1x2 Tall) in Periphery */}
                <motion.div 
                  whileHover={{ y: -5, scale: 1.01 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  className="bg-white border border-slate-200 p-5 rounded-3xl shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">اعلان‌ها و هشدارهای حاشیه</h3>
                    <div className="space-y-2.5 max-h-[165px] overflow-y-auto pr-1">
                      {notifications.slice(0, 4).map((n) => (
                        <div key={n.id} className="p-2 bg-slate-50/50 hover:bg-slate-50 rounded-xl border border-slate-100 flex gap-2 items-start text-[10px]">
                          <span className="text-xs mt-0.5 shrink-0">🔔</span>
                          <div className="space-y-0.5">
                            <p className="font-semibold text-slate-800 leading-relaxed">{n.message}</p>
                            <span className="text-[9px] text-slate-400 font-sans block">{n.time}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 mt-3 text-center">
                    <span className="text-[9px] text-slate-400 font-sans">سامانه پایش اوج‌رسان - همگام‌سازی ابری فعال است</span>
                  </div>
                </motion.div>

              </div>
            </div>
          )}
          {activeSubTab === 'buildings' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">لیست ساختمان‌های تحت پوشش شرکت</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">مشاهده مشخصات فنی، زمان‌بندی ادواری و اطلاعات مالکان ساختمان‌ها</p>
                </div>
                <div className="flex items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-start">
                  {/* COLUMN MANAGER dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setShowBldColManager(!showBldColManager)}
                      className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-3xs"
                    >
                      <Sliders size={12} className="text-slate-500" />
                      مدیریت ستون‌ها
                    </button>
                    {showBldColManager && (
                      <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-52 bg-white border border-slate-200 rounded-2xl shadow-xl p-3.5 z-30 text-right space-y-1.5 animate-fade-in">
                        <div className="text-[10px] font-black text-slate-400 pb-1.5 border-b border-slate-100 mb-2">ستون‌های فعال</div>
                        
                        <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                          <input
                            type="checkbox"
                            checked={bldColVisible.customerName}
                            onChange={(e) => setBldColVisible({ ...bldColVisible, customerName: e.target.checked })}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span>مدیریت ساختمان</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                          <input
                            type="checkbox"
                            checked={bldColVisible.elevatorType}
                            onChange={(e) => setBldColVisible({ ...bldColVisible, elevatorType: e.target.checked })}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span>مشخصات آسانسور</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                          <input
                            type="checkbox"
                            checked={bldColVisible.lastServiceDate}
                            onChange={(e) => setBldColVisible({ ...bldColVisible, lastServiceDate: e.target.checked })}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span>آخرین سرویس</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                          <input
                            type="checkbox"
                            checked={bldColVisible.nextServiceDate}
                            onChange={(e) => setBldColVisible({ ...bldColVisible, nextServiceDate: e.target.checked })}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span>سرویس بعدی</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                          <input
                            type="checkbox"
                            checked={bldColVisible.address}
                            onChange={(e) => setBldColVisible({ ...bldColVisible, address: e.target.checked })}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span>آدرس پستی</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                          <input
                            type="checkbox"
                            checked={bldColVisible.status}
                            onChange={(e) => setBldColVisible({ ...bldColVisible, status: e.target.checked })}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span>وضعیت</span>
                        </label>
                      </div>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 font-sans">{buildings.length} ساختمان فعال</span>
                </div>
              </div>

              {/* Mobile Horizontal Scroll Indicator Hint */}
              <div className="md:hidden flex items-center justify-center gap-1.5 bg-indigo-50/60 border border-indigo-100/40 p-2.5 rounded-2xl text-[10px] font-bold text-indigo-700 animate-pulse">
                <span>↔️ جهت مشاهده تمام ستون‌ها، جدول را به چپ یا راست بکشید</span>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-2xl shadow-3xs scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
                <table className="w-full text-right text-xs min-w-[700px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                      <th className="px-4 py-3.5">نام مجتمع / ساختمان</th>
                      {bldColVisible.customerName && <th className="px-4 py-3.5">مدیریت ساختمان</th>}
                      {bldColVisible.elevatorType && <th className="px-4 py-3.5">مشخصات آسانسور</th>}
                      {bldColVisible.lastServiceDate && <th className="px-4 py-3.5">آخرین سرویس</th>}
                      {bldColVisible.nextServiceDate && <th className="px-4 py-3.5">سرویس بعدی</th>}
                      {bldColVisible.address && <th className="px-4 py-3.5">آدرس پستی</th>}
                      {bldColVisible.status && <th className="px-4 py-3.5">وضعیت</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBuildings.map((b) => (
                      <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50/40 text-slate-700 transition-colors">
                        <td className="px-4 py-3.5 font-bold text-slate-900">{b.name}</td>
                        {bldColVisible.customerName && (
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-slate-800">{b.customerName}</div>
                            <div className="text-[10px] text-slate-400 font-sans">{b.customerPhone}</div>
                          </td>
                        )}
                        {bldColVisible.elevatorType && (
                          <td className="px-4 py-3.5">
                            <div>{b.elevatorType}</div>
                            <div className="text-[10px] text-slate-400 font-sans">{b.floors} طبقه</div>
                          </td>
                        )}
                        {bldColVisible.lastServiceDate && <td className="px-4 py-3.5 font-sans text-[11px]">{b.lastServiceDate}</td>}
                        {bldColVisible.nextServiceDate && <td className="px-4 py-3.5 font-sans text-[11px] text-slate-500">{b.nextServiceDate}</td>}
                        {bldColVisible.address && <td className="px-4 py-3.5 text-[11px] max-w-xs truncate" title={b.address}>{b.address}</td>}
                        {bldColVisible.status && (
                          <td className="px-4 py-3.5">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              b.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                              b.status === 'warning' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'bg-red-50 text-red-700 border border-red-100'
                            }`}>
                              {b.status === 'active' ? 'عادی' :
                               b.status === 'warning' ? 'نیاز به بازدید' : 'متوقف'}
                            </span>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. TECHNICIANS & GPS */}
          {activeSubTab === 'technicians' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Tech Cards */}
                <div className="lg:col-span-5 space-y-3">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">جزئیات تله‌متری پرسنل فنی</h3>
                  <div className="space-y-3">
                    {technicians.map((t) => (
                      <div key={t.id} className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-indigo-600 hover:shadow-xs transition-all">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-3xl">{t.avatar}</span>
                            <div>
                              <h4 className="text-xs font-bold text-slate-900">{t.name}</h4>
                              <p className="text-[10px] text-slate-500 font-bold">{t.specialty}</p>
                            </div>
                          </div>
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-sans font-bold ${
                            t.status === 'online' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                            t.status === 'busy' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {t.status === 'online' ? 'آماده‌به‌کار' :
                             t.status === 'busy' ? 'در ماموریت' : 'خارج از شیفت'}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 text-center text-slate-500 text-[10px] font-sans">
                          <div>
                            <div className="text-[11px] font-bold text-slate-900">{t.rating} ★</div>
                            <div className="mt-0.5 text-[9px]">امتیاز رضایت</div>
                          </div>
                          <div>
                            <div className="text-[11px] font-bold text-slate-900">{t.completedTasksCount}</div>
                            <div className="mt-0.5 text-[9px]">سرویس‌ها</div>
                          </div>
                          <div>
                            <div className="text-[11px] font-bold text-slate-900">{t.phone}</div>
                            <div className="mt-0.5 text-[9px]">تلفن تماس</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Conceptual Live Map */}
                <div className="lg:col-span-7 space-y-3">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span>نقشه رادار زنده تله‌متری (GPS Tracking)</span>
                    <span className="text-[10px] text-emerald-500 flex items-center gap-1 animate-pulse">● سرور ماهواره فعال</span>
                  </h3>
                  <div className="border border-slate-200 rounded-3xl h-[420px] bg-slate-950 relative overflow-hidden flex items-center justify-center shadow-inner">
                    {/* Fake radar lines */}
                    <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
                    
                    {/* Tehrans contour concepts inside map */}
                    <div className="absolute w-72 h-72 rounded-full border border-slate-800 opacity-20"></div>
                    <div className="absolute w-[440px] h-[440px] rounded-full border border-slate-800 opacity-15"></div>
                    
                    {/* Simulated points of buildings and technicians */}
                    {/* Buildings */}
                    <div className="absolute top-[35%] right-[25%] text-center text-white z-10">
                      <div className="w-2.5 h-2.5 bg-sky-500 rounded-full ring-4 ring-sky-500/20 mx-auto"></div>
                      <span className="text-[9px] bg-slate-950/80 border border-slate-800 px-1.5 py-0.5 rounded-md block mt-1">رویال</span>
                    </div>
                    <div className="absolute top-[60%] right-[55%] text-center text-white z-10">
                      <div className="w-2.5 h-2.5 bg-sky-500 rounded-full ring-4 ring-sky-500/20 mx-auto"></div>
                      <span className="text-[9px] bg-slate-950/80 border border-slate-800 px-1.5 py-0.5 rounded-md block mt-1">برج الماس</span>
                    </div>
                    <div className="absolute top-[20%] right-[70%] text-center text-white z-10">
                      <div className="w-2.5 h-2.5 bg-red-500 rounded-full ring-4 ring-red-500/20 mx-auto"></div>
                      <span className="text-[9px] bg-slate-950/80 border border-slate-800 px-1.5 py-0.5 rounded-md block mt-1">برج میلاد</span>
                    </div>

                    {/* Active Technicians */}
                    <div className="absolute top-[45%] right-[40%] text-center text-white z-10 animate-pulse">
                      <div className="w-3.5 h-3.5 bg-emerald-500 rounded-full ring-4 ring-emerald-500/40 flex items-center justify-center text-[10px] mx-auto font-bold">🛠️</div>
                      <span className="text-[9px] bg-emerald-950/90 text-emerald-300 border border-emerald-800 px-1.5 py-0.5 rounded-md block mt-1 font-semibold">حمید محسنی (انلاین)</span>
                    </div>

                    <div className="absolute top-[58%] right-[48%] text-center text-white z-10">
                      <div className="w-3.5 h-3.5 bg-amber-500 rounded-full ring-4 ring-amber-500/40 flex items-center justify-center text-[10px] mx-auto font-bold">🛠️</div>
                      <span className="text-[9px] bg-amber-950/90 text-amber-300 border border-amber-800 px-1.5 py-0.5 rounded-md block mt-1 font-semibold">کامران مرادی (مسیر الماس)</span>
                    </div>

                    <div className="absolute bottom-4 right-4 bg-slate-900/95 border border-slate-800 p-3 rounded-xl text-white font-sans text-[10px] space-y-1.5 max-w-xs z-10">
                      <h4 className="font-bold text-slate-200 border-b border-slate-800 pb-1">سیستم موقعیت‌یاب ناوگان (GPS)</h4>
                      <p className="text-slate-400">انتقال زنده ترافیک و موقعیت از طریق توابع مکانی Redis Geo و تبادل وب‌سوکت دوطرفه.</p>
                      <div className="flex gap-4 pt-1 text-slate-400">
                        <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-sky-500" /> ساختمان</span>
                        <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> تکنسین</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. INVOICES */}
          {activeSubTab === 'invoices' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">لیست فاکتورها و وضعیت تاییدیه مالی</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">مشاهده، فیلتر و خروجی رسمی فاکتورهای صادره برای ساختمان‌ها</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap self-stretch sm:self-auto justify-between sm:justify-start">
                  <div className="flex items-center gap-2">
                    {/* COLUMN MANAGER dropdown */}
                    <div className="relative">
                      <button
                        onClick={() => setShowInvColManager(!showInvColManager)}
                        className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-3xs"
                      >
                        <Sliders size={12} className="text-slate-500" />
                        ستون‌ها
                      </button>
                      {showInvColManager && (
                        <div className="absolute left-0 mt-2 w-52 bg-white border border-slate-200 rounded-2xl shadow-xl p-3.5 z-30 text-right space-y-1.5 animate-fade-in">
                          <div className="text-[10px] font-black text-slate-400 pb-1.5 border-b border-slate-100 mb-2">ستون‌های فعال فاکتور</div>
                          
                          <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                            <input
                              type="checkbox"
                              checked={invColVisible.id}
                              onChange={(e) => setInvColVisible({ ...invColVisible, id: e.target.checked })}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                            />
                            <span>شماره فاکتور</span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                            <input
                              type="checkbox"
                              checked={invColVisible.buildingName}
                              onChange={(e) => setInvColVisible({ ...invColVisible, buildingName: e.target.checked })}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                            />
                            <span>مربوط به ساختمان</span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                            <input
                              type="checkbox"
                              checked={invColVisible.customerName}
                              onChange={(e) => setInvColVisible({ ...invColVisible, customerName: e.target.checked })}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                            />
                            <span>نام مشتری</span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                            <input
                              type="checkbox"
                              checked={invColVisible.amount}
                              onChange={(e) => setInvColVisible({ ...invColVisible, amount: e.target.checked })}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                            />
                            <span>مبلغ کل فاکتور</span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                            <input
                              type="checkbox"
                              checked={invColVisible.date}
                              onChange={(e) => setInvColVisible({ ...invColVisible, date: e.target.checked })}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                            />
                            <span>تاریخ صدور</span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                            <input
                              type="checkbox"
                              checked={invColVisible.dueDate}
                              onChange={(e) => setInvColVisible({ ...invColVisible, dueDate: e.target.checked })}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                            />
                            <span>مهلت پرداخت</span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg text-[11px] font-bold text-slate-700 select-none">
                            <input
                              type="checkbox"
                              checked={invColVisible.status}
                              onChange={(e) => setInvColVisible({ ...invColVisible, status: e.target.checked })}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                            />
                            <span>وضعیت پرداخت</span>
                          </label>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setPrintType('invoices');
                        setIsPrintModalOpen(true);
                      }}
                      className="px-3.5 py-2 bg-indigo-50 border border-indigo-150 hover:bg-indigo-100 text-indigo-700 rounded-xl text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-3xs"
                    >
                      <Printer size={12} />
                      خروجی PDF لیست فاکتورها
                    </button>
                  </div>
                  <span className="text-[11px] text-slate-500 font-sans">{filteredInvoices.length} فاکتور یافت شد</span>
                </div>
              </div>

              {/* Mobile Horizontal Scroll Indicator Hint */}
              <div className="md:hidden flex items-center justify-center gap-1.5 bg-indigo-50/60 border border-indigo-100/40 p-2.5 rounded-2xl text-[10px] font-bold text-indigo-700 animate-pulse">
                <span>↔️ جهت مشاهده تمام ستون‌ها، جدول را به چپ یا راست بکشید</span>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-2xl shadow-3xs scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
                <table className="w-full text-right text-xs min-w-[750px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                      {invColVisible.id && <th className="px-4 py-3.5">شماره فاکتور</th>}
                      {invColVisible.buildingName && <th className="px-4 py-3.5">مربوط به ساختمان</th>}
                      {invColVisible.customerName && <th className="px-4 py-3.5">نام مشتری</th>}
                      {invColVisible.amount && <th className="px-4 py-3.5">مبلغ کل فاکتور</th>}
                      {invColVisible.date && <th className="px-4 py-3.5">تاریخ صدور</th>}
                      {invColVisible.dueDate && <th className="px-4 py-3.5">مهلت پرداخت</th>}
                      {invColVisible.status && <th className="px-4 py-3.5">وضعیت پرداخت</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.map((inv) => (
                      <tr key={inv.id} className="border-b border-slate-100 hover:bg-slate-50/40 text-slate-700 transition-colors">
                        {invColVisible.id && <td className="px-4 py-3.5 font-mono font-bold text-slate-950">{inv.id}</td>}
                        {invColVisible.buildingName && <td className="px-4 py-3.5 font-bold text-slate-900">{inv.buildingName}</td>}
                        {invColVisible.customerName && <td className="px-4 py-3.5">{inv.customerName}</td>}
                        {invColVisible.amount && <td className="px-4 py-3.5 font-sans font-bold text-indigo-600">{inv.amount.toLocaleString('fa-IR')} ریال</td>}
                        {invColVisible.date && <td className="px-4 py-3.5 font-sans text-[11px]">{inv.date}</td>}
                        {invColVisible.dueDate && <td className="px-4 py-3.5 font-sans text-[11px] text-slate-500">{inv.dueDate}</td>}
                        {invColVisible.status && (
                          <td className="px-4 py-3.5">
                            <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-sans font-bold ${
                              inv.status === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100 animate-pulse'
                            }`}>
                              {inv.status === 'paid' ? 'تسویه شده' : 'معلق / بدهکار'}
                            </span>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. CONTRACTS */}
          {activeSubTab === 'contracts' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">قراردادهای سالانه نگهداری و پشتیبانی</h3>
                <span className="text-[11px] text-slate-500 font-sans">{contracts.length} قرارداد فعال</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {contracts.map((c) => (
                  <div key={c.id} className="p-5 rounded-3xl border border-slate-200 bg-white space-y-4 hover:shadow-sm transition-all flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">{c.buildingName}</h4>
                          <p className="text-[10px] text-slate-400 mt-0.5">مشتری: {c.customerName}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          c.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}>
                          {c.status === 'active' ? 'فعال و تحت پوشش' : 'معلق / منقضی'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px] font-sans border-t border-b border-slate-100 py-3 text-slate-500 my-3">
                        <div>شروع: {c.startDate}</div>
                        <div>خاتمه: {c.endDate}</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <span className="text-[10px] text-slate-400 block">مبلغ سالانه قرارداد</span>
                        <span className="text-xs font-bold text-slate-900 font-sans">{c.price.toLocaleString('fa-IR')} ریال</span>
                      </div>
                      <button className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold rounded-xl cursor-pointer transition-all">
                        📄 دانلود قرارداد PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. INTERACTIVE GEOGRAPHIC MAP WIDGET */}
          {activeSubTab === 'map' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">نقشه تعاملی پراکندگی جغرافیایی ساختمان‌ها</h3>
                  <p className="text-[10px] text-slate-500 mt-1">مشاهده و مدیریت موقعیت، زون‌بندی و پایش توزیع آسانسورهای تحت قرارداد در مناطق شهری</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsMapFullscreen(true)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-250 text-slate-800 rounded-xl text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-3xs"
                  >
                    <Maximize2 size={12} />
                    نمای تمام‌صفحه نقشه
                  </button>
                  <span className="text-[10px] bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl font-bold font-sans flex items-center gap-1.5">
                    <MapPin size={12} className="text-indigo-600" />
                    برخط (موقعیت‌یاب ماهواره‌ای هماهنگ)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Visual Map Area (8 Columns) */}
                <div className="lg:col-span-8 bg-slate-950 border border-slate-900 rounded-3xl p-6 relative h-[500px] overflow-hidden flex flex-col justify-between text-white shadow-xl select-none">
                  {/* Subtle Radar/Grid background */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-25" />
                  <div className="absolute inset-0 bg-radial-gradient(ellipse_at_center,transparent_20%,#090d16_90%)" />
                  
                  {/* Map Header Overlay */}
                  <div className="z-10 bg-slate-900/90 backdrop-blur-xs border border-slate-800 p-3 rounded-2xl max-w-sm">
                    <h4 className="text-[10px] font-black text-indigo-400">راهنمای وضعیت سلامت بر روی نقشه</h4>
                    <div className="flex gap-4 mt-2 text-[8px] font-bold text-slate-400 font-sans">
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" /> در حال کار ({buildings.filter(b => b.status === 'active').length})</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" /> نیاز به سرویس ({buildings.filter(b => b.status === 'warning').length})</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" /> متوقف / قطعه ({buildings.filter(b => b.status === 'inactive').length})</span>
                    </div>
                  </div>

                  {/* Visual Tehran District Zones (SVG Layout/Boxes) */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    {/* District 1 (North) */}
                    <div className="absolute top-[12%] right-[40%] w-52 h-24 border border-indigo-500/10 bg-indigo-500/[0.01] hover:bg-indigo-500/[0.05] rounded-3xl flex items-center justify-center">
                      <span className="text-[14px] font-bold text-indigo-500/10 uppercase tracking-widest font-sans">منطقه ۱ - شمال تهران</span>
                    </div>
                    {/* District 3 (Center North) */}
                    <div className="absolute top-[32%] right-[35%] w-60 h-20 border border-slate-500/10 bg-slate-500/[0.01] hover:bg-slate-500/[0.05] rounded-3xl flex items-center justify-center">
                      <span className="text-[14px] font-bold text-slate-500/10 uppercase tracking-widest font-sans">منطقه ۳ - ظفر و الهیه</span>
                    </div>
                    {/* District 2 (West Center) */}
                    <div className="absolute top-[36%] right-[60%] w-44 h-36 border border-teal-500/10 bg-teal-500/[0.01] hover:bg-teal-500/[0.05] rounded-3xl flex items-center justify-center">
                      <span className="text-[14px] font-bold text-teal-500/10 uppercase tracking-widest font-sans">منطقه ۲ - سعادت آباد</span>
                    </div>
                    {/* District 6 (Center) */}
                    <div className="absolute top-[52%] right-[32%] w-56 h-28 border border-amber-500/10 bg-amber-500/[0.01] hover:bg-amber-500/[0.05] rounded-3xl flex items-center justify-center">
                      <span className="text-[14px] font-bold text-amber-500/10 uppercase tracking-widest font-sans">منطقه ۶ - فاطمی و امیرآباد</span>
                    </div>
                  </div>

                  {/* Interactive Building Dots (Markers) */}
                  <div className="absolute inset-0 z-20 pointer-events-auto">
                    {buildings.map((b, index) => {
                      const latVal = b.lat || (35.6892 + (index * 0.02) - 0.03);
                      const lngVal = b.lng || (51.3890 + (index * 0.03) - 0.045);
                      
                      const topPercent = 100 - Math.min(Math.max(((latVal - 35.60) / 0.18) * 100, 10), 90);
                      const rightPercent = Math.min(Math.max(((lngVal - 51.25) / 0.28) * 100, 10), 90);

                      let dotColor = 'bg-emerald-500 ring-emerald-500/30';
                      if (b.status === 'warning') dotColor = 'bg-amber-500 ring-amber-500/30';
                      if (b.status === 'inactive') dotColor = 'bg-rose-500 ring-rose-500/30';

                      return (
                        <div
                          key={b.id}
                          style={{ top: `${topPercent}%`, right: `${rightPercent}%` }}
                          className="absolute group/marker cursor-pointer"
                        >
                          <div className={`w-3.5 h-3.5 ${dotColor} rounded-full ring-4 animate-pulse flex items-center justify-center text-[7px] font-bold text-white font-sans`}>
                            {b.floors}
                          </div>
                          
                          {/* Rich Floating Tooltip */}
                          <div className="absolute bottom-6 right-1/2 translate-x-1/2 scale-0 group-hover/marker:scale-100 transition-all duration-200 origin-bottom bg-slate-950 border border-slate-800 p-3 rounded-2xl w-52 text-right shadow-2xl z-30 pointer-events-auto leading-normal">
                            <h5 className="font-extrabold text-[10px] text-white flex items-center justify-between border-b border-slate-800 pb-1.5 mb-1.5">
                              <span>{b.name}</span>
                              <span className={`w-2 h-2 rounded-full ${
                                b.status === 'active' ? 'bg-emerald-500' :
                                b.status === 'warning' ? 'bg-amber-500' : 'bg-rose-500'
                              }`} />
                            </h5>
                            <p className="text-[8px] text-slate-400">📍 منطقه شهری: {b.zone || 'نامشخص'}</p>
                            <p className="text-[8px] text-slate-400">🏢 آدرس: {b.address}</p>
                            <p className="text-[8px] text-slate-400 mt-1 font-sans">📅 سرویس بعدی: {b.nextServiceDate}</p>
                            
                            <div className="border-t border-slate-800/85 pt-1.5 mt-1.5 flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setNewBldId(b.id);
                                  setNewType(b.status === 'warning' ? 'periodic' : b.status === 'inactive' ? 'repair' : 'periodic');
                                  setIsNewServiceOpen(true);
                                }}
                                className="flex-1 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-[8px] font-black cursor-pointer transition-colors text-center"
                              >
                                اعزام مأمور فنی
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Map Footer Metadata Overlay */}
                  <div className="z-10 self-end w-full flex justify-between items-center bg-slate-900/95 border border-slate-800/80 p-3 rounded-2xl">
                    <span className="text-[8px] text-slate-400 font-sans">پوشش کامل ترافیکی تهران بزرگ</span>
                    <span className="text-[8px] text-emerald-400 font-sans font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      تثبیت دکل‌های فنی و فرستنده‌های پینگ فعال
                    </span>
                  </div>

                </div>

                {/* Zone Management Panel (4 Columns) */}
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                      <Sliders size={13} className="text-indigo-600" />
                      مدیریت توزیع و اصلاح زون‌ها
                    </h4>
                    
                    <p className="text-[10px] text-slate-500 leading-normal">
                      با ویرایش زون جغرافیایی ساختمان‌ها، بارهای کاری تکنسین‌ها در مناطق مختلف شهری به صورت هوشمند بازتوزیع می‌شود:
                    </p>

                    <div className="space-y-3 pt-2 max-h-[220px] overflow-y-auto pr-1">
                      {buildings.map((b) => (
                        <div key={b.id} className="p-3 bg-slate-50/80 border border-slate-100 rounded-xl space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-800 text-[10px]">{b.name}</span>
                            <span className="text-[8px] font-sans text-slate-400">{b.elevatorType}</span>
                          </div>
                          
                          <div className="flex items-center gap-2 justify-between">
                            <span className="text-[9px] text-slate-500">زون فعلی:</span>
                            <select
                              value={b.zone || 'منطقه ۶'}
                              onChange={(e) => {
                                if (onUpdateBuildingZone) {
                                  onUpdateBuildingZone(b.id, e.target.value);
                                }
                              }}
                              className="bg-white border border-slate-200 text-slate-700 text-[10px] p-1 rounded-lg focus:outline-none focus:border-indigo-500 font-sans cursor-pointer"
                            >
                              <option value="منطقه ۱">منطقه ۱ - شمال</option>
                              <option value="منطقه ۲">منطقه ۲ - غرب</option>
                              <option value="منطقه ۳">منطقه ۳ - شمال شرق</option>
                              <option value="منطقه ۶">منطقه ۶ - مرکز</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-indigo-50/70 border border-indigo-100/60 p-3.5 rounded-2xl text-indigo-900 leading-normal">
                    <h5 className="font-bold text-[10px] flex items-center gap-1 mb-1">
                      💡 تعادل ظرفیت پرسنل فنی
                    </h5>
                    <p className="text-[9px] text-indigo-700">
                      پراکندگی کنونی در منطقه ۳ سنگین است. توصیه می‌شود با انتقال چند پروژه به منطقه ۶، فشار مأموریتی را متعادل نمایید.
                    </p>
                  </div>

                </div>

              </div>
            </div>
          )}
        </>
      )}
        </div>
      </div>

      {/* MODAL 1: CREATE SERVICE ORDER */}
      {isNewServiceOpen && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="modal-create-service">
          <div className="bg-white rounded-xl border border-neutral-200 shadow-xl max-w-md w-full p-6 text-neutral-800 animate-slide-up">
            <div className="flex items-center justify-between border-b border-neutral-150 pb-3 mb-4">
              <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-1.5">
                <ClipboardList size={16} />
                ثبت و ارجاع سفارش کار جدید به تکنسین
              </h3>
              <button onClick={() => setIsNewServiceOpen(false)} className="text-neutral-400 hover:text-neutral-600 cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateServiceSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-500 font-bold mb-1.5" htmlFor="bld-select">انتخاب ساختمان</label>
                <select
                  id="bld-select"
                  value={newBldId}
                  onChange={(e) => setNewBldId(e.target.value)}
                  className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none focus:border-neutral-900 bg-neutral-50"
                  required
                >
                  <option value="">-- یک ساختمان انتخاب کنید --</option>
                  {buildings.map(b => (
                    <option key={b.id} value={b.id}>{b.name} ({b.elevatorType})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-500 font-bold mb-1.5" htmlFor="tech-select">تخصیص به تکنسین</label>
                <select
                  id="tech-select"
                  value={newTechId}
                  onChange={(e) => setNewTechId(e.target.value)}
                  className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none focus:border-neutral-900 bg-neutral-50"
                  required
                >
                  <option value="">-- یک تکنسین ارجاعی انتخاب کنید --</option>
                  {technicians.map(t => (
                    <option key={t.id} value={t.id}>{t.name} - {t.specialty} ({t.status === 'online' ? 'آماده' : 'مشغول'})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-500 font-bold mb-1.5" htmlFor="type-select">نوع سرویس</label>
                  <select
                    id="type-select"
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none"
                  >
                    <option value="periodic">سرویس دوره‌ای</option>
                    <option value="emergency">خرابی اضطراری</option>
                    <option value="repair">تعمیرات فنی و اورهال</option>
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-500 font-bold mb-1.5" htmlFor="priority-select">اولویت ارجاع</label>
                  <select
                    id="priority-select"
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none"
                  >
                    <option value="low">کم (عادی)</option>
                    <option value="medium">متوسط</option>
                    <option value="high">بالا</option>
                    <option value="critical">بحرانی (خرابی شدید)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-neutral-500 font-bold mb-1.5" htmlFor="desc-textarea">توضیحات و دستورالعمل برای تکنسین</label>
                <textarea
                  id="desc-textarea"
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="خرابی دکمه فتوسل یا توضیحات سرویس ماهانه..."
                  className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none focus:border-neutral-900 resize-none font-sans"
                  required
                />
              </div>

              {/* Intelligent Suggestion Engine Widget */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 mt-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-indigo-700 flex items-center gap-1">
                    <Cpu size={12} className="text-indigo-600 animate-spin" style={{ animationDuration: '3s' }} />
                    موتور پیشنهاددهنده هوشمند قطعات (انبار برخط)
                  </span>
                  <span className="text-[8px] bg-indigo-50 text-indigo-700 px-1.5 py-0.2 rounded font-bold">هوشمند پایش</span>
                </div>
                
                <p className="text-[9px] text-slate-500 leading-normal">
                  بر اساس توصیف عیب یا نوع سرویس انتخابی، سیستم قطعات زیر را جهت همراه داشتن تکنسین توصیه می‌کند:
                </p>

                <div className="grid grid-cols-1 gap-2 pt-1 max-h-40 overflow-y-auto pr-1">
                  {getSuggestedParts(newDesc, newType).map((part) => (
                    <div key={part.id} className="p-2 bg-white border border-slate-100 rounded-lg flex items-center justify-between hover:border-indigo-200 transition-colors">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-800 text-[10px]">{part.name}</span>
                        <div className="flex items-center gap-2 text-[8px] text-slate-400 font-sans">
                          <span>قیمت واحد: {part.price.toLocaleString('fa-IR')} ریال</span>
                          <span className="text-slate-300">|</span>
                          <span className={part.stock > 5 ? 'text-emerald-600 font-bold' : 'text-amber-600 font-bold'}>
                            موجودی انبار: {part.stock.toLocaleString('fa-IR')} عدد
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!newDesc.includes(part.name)) {
                            setNewDesc(prev => prev ? `${prev}\n- نیاز به همراه داشتن: ${part.name}` : `- نیاز به همراه داشتن: ${part.name}`);
                          }
                        }}
                        className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-800 font-extrabold rounded-lg text-[9px] cursor-pointer transition-colors"
                      >
                        + تخصیص به مأموریت
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg font-bold transition-all cursor-pointer"
                >
                  ثبت ارجاع کار (Assign)
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewServiceOpen(false)}
                  className="px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-lg font-semibold cursor-pointer"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: NEW BUILDING */}
      {isNewBldOpen && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="modal-create-building">
          <div className="bg-white rounded-xl border border-neutral-200 shadow-xl max-w-md w-full p-6 text-neutral-800 animate-slide-up">
            <div className="flex items-center justify-between border-b border-neutral-150 pb-3 mb-4">
              <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-1.5">
                <Building2 size={16} />
                ثبت ساختمان جدید در سامانه
              </h3>
              <button onClick={() => setIsNewBldOpen(false)} className="text-neutral-400 hover:text-neutral-600 cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateBuildingSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-500 font-bold mb-1.5" htmlFor="bld-name">نام ساختمان / مجتمع مسکونی</label>
                <input
                  id="bld-name"
                  type="text"
                  value={bldName}
                  onChange={(e) => setBldName(e.target.value)}
                  placeholder="مثال: مجتمع مسکونی نیلوفر"
                  className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none focus:border-neutral-900"
                  required
                />
              </div>

              <div>
                <label className="block text-neutral-500 font-bold mb-1.5" htmlFor="bld-address">آدرس پستی کامل</label>
                <input
                  id="bld-address"
                  type="text"
                  value={bldAddress}
                  onChange={(e) => setBldAddress(e.target.value)}
                  placeholder="تهران، خیابان شریعتی، کوچه..."
                  className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none focus:border-neutral-900"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-500 font-bold mb-1.5" htmlFor="bld-cust">نام مدیر ساختمان (مشتری)</label>
                  <input
                    id="bld-cust"
                    type="text"
                    value={bldCust}
                    onChange={(e) => setBldCust(e.target.value)}
                    placeholder="مهندس طاهری"
                    className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-neutral-500 font-bold mb-1.5" htmlFor="bld-phone">تلفن همراه مشتری</label>
                  <input
                    id="bld-phone"
                    type="text"
                    value={bldPhone}
                    onChange={(e) => setBldPhone(e.target.value)}
                    placeholder="0912..."
                    className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none font-sans"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-500 font-bold mb-1.5" htmlFor="bld-elevator">نوع آسانسور</label>
                  <select
                    id="bld-elevator"
                    value={bldElevator}
                    onChange={(e) => setBldElevator(e.target.value)}
                    className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none"
                  >
                    <option value="کششی گیربکس‌دار">کششی گیربکس‌دار</option>
                    <option value="کششی گیرلس (لوکس)">کششی گیرلس (لوکس)</option>
                    <option value="هیدرولیک (بیماربر)">هیدرولیک (بیماربر)</option>
                    <option value="روم‌لس MRL پرسرعت">روم‌لس MRL پرسرعت</option>
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-500 font-bold mb-1.5" htmlFor="bld-floors">تعداد طبقات ساختمان</label>
                  <input
                    id="bld-floors"
                    type="number"
                    value={bldFloors}
                    onChange={(e) => setBldFloors(Number(e.target.value))}
                    min={1}
                    max={100}
                    className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none font-sans"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg font-bold transition-all cursor-pointer"
                >
                  ثبت مجتمع در سامانه
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewBldOpen(false)}
                  className="px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-lg font-semibold cursor-pointer"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: REVIEW AND APPROVE REPORT */}
      {isReviewOpen && selectedReviewOrder && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="modal-review-report">
          <div className="bg-white rounded-xl border border-neutral-200 shadow-xl max-w-lg w-full p-6 text-neutral-800 max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between border-b border-neutral-150 pb-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-neutral-900">بررسی، تایید قبض و صدور فاکتور نهایی</h3>
                <p className="text-[10px] text-neutral-400 font-sans mt-0.5">سفارش شماره {selectedReviewOrder.id} - مربوط به {selectedReviewOrder.buildingName}</p>
              </div>
              <button onClick={() => { setIsReviewOpen(false); setSelectedReviewOrder(null); }} className="text-neutral-400 hover:text-neutral-600 cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Report summary from tech */}
              <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-200 space-y-2">
                <div>
                  <span className="font-semibold text-neutral-500 block">گزارش فنی تکنسین ({selectedReviewOrder.technicianName}):</span>
                  <p className="text-neutral-800 leading-relaxed mt-1">{selectedReviewOrder.technicianNotes}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-3 pt-2 text-[10px] border-t border-neutral-200/60 text-neutral-500 font-sans">
                  <div>زمان شروع: {selectedReviewOrder.startTime}</div>
                  <div>زمان اتمام: {selectedReviewOrder.endTime}</div>
                </div>

                {/* Simulated signature view */}
                {selectedReviewOrder.clientSignature && (
                  <div className="pt-2 border-t border-neutral-200/60 flex items-center justify-between">
                    <span className="font-semibold text-neutral-500">امضای الکترونیک مشتری:</span>
                    <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-150 text-indigo-700 rounded text-[10px] font-mono font-medium">{selectedReviewOrder.clientSignature}</span>
                  </div>
                )}
              </div>

              {/* Recorded media simulation */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="font-semibold text-neutral-500 block mb-1">تصویر کارگاه (ثبت شده):</span>
                  <div className="h-28 rounded-lg overflow-hidden border border-neutral-200 relative group">
                    <img 
                      src={selectedReviewOrder.images[0] || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=400&auto=format&fit=crop'} 
                      alt="کارگاه" 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                </div>
                <div>
                  <span className="font-semibold text-neutral-500 block mb-1">ضبط ویدئو (تایید عملکرد):</span>
                  <div className="h-28 rounded-lg bg-neutral-900 border border-neutral-800 flex flex-col items-center justify-center text-white relative">
                    <Play size={20} className="text-neutral-300" />
                    <span className="text-[9px] text-neutral-400 mt-2 font-sans">play_report_b2.mp4 (۱۲ ثانیه)</span>
                    <span className="absolute top-2 left-2 px-1 bg-red-600 rounded text-[8px] uppercase">HD</span>
                  </div>
                </div>
              </div>

              {/* Added parts by tech */}
              <div>
                <span className="font-semibold text-neutral-500 block mb-1.5">قطعات مصرفی تکنسین:</span>
                {reviewParts.length === 0 ? (
                  <div className="p-3 text-center border border-dashed border-neutral-200 rounded-lg text-neutral-400 text-[11px]">تکنسین قطعه مصرفی ثبت نکرده است.</div>
                ) : (
                  <div className="space-y-1.5">
                    {reviewParts.map((p, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 border border-neutral-200 rounded bg-white">
                        <div>
                          <span className="font-bold text-neutral-800">{p.name}</span>
                          <span className="font-sans text-[10px] text-neutral-400 block">{p.quantity} عدد × {p.price.toLocaleString('fa-IR')} ریال</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removePartFromReview(p.id)}
                          className="text-red-500 hover:text-red-700 text-[10px] font-bold cursor-pointer"
                        >
                          حذف
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add parts selector */}
              <div>
                <label className="block text-neutral-500 font-bold mb-1.5">اصلاح / افزودن قطعه بیشتر توسط مسئول دفتر:</label>
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      addPartToReview(e.target.value);
                      e.target.value = ''; // Reset select
                    }
                  }}
                  className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none"
                >
                  <option value="">-- برای افزودن یک قطعه کلیک کنید --</option>
                  {AVAILABLE_PARTS.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.price.toLocaleString('fa-IR')} ریال)</option>
                  ))}
                </select>
              </div>

              {/* Adjust service cost */}
              <div>
                <label className="block text-neutral-500 font-bold mb-1" htmlFor="review-cost-input">هزینه خدمات (اجرت کار):</label>
                <div className="relative">
                  <input
                    id="review-cost-input"
                    type="number"
                    value={reviewCost}
                    onChange={(e) => setReviewCost(Number(e.target.value))}
                    className="w-full p-2 border border-neutral-250 rounded-lg focus:outline-none font-sans"
                  />
                  <span className="absolute left-2.5 top-2 text-neutral-400 font-semibold">ریال</span>
                </div>
              </div>

              {/* Invoice breakdown summary */}
              <div className="p-3 bg-neutral-900 text-white rounded-lg space-y-1 font-sans text-[11px]">
                <div className="flex justify-between">
                  <span>هزینه خدمات (اجرت):</span>
                  <span>{reviewCost.toLocaleString('fa-IR')} ریال</span>
                </div>
                <div className="flex justify-between">
                  <span>هزینه قطعات مصرفی:</span>
                  <span>{reviewParts.reduce((sum, p) => sum + (p.price * p.quantity), 0).toLocaleString('fa-IR')} ریال</span>
                </div>
                <div className="flex justify-between font-bold border-t border-neutral-800 pt-1.5 text-xs text-amber-400">
                  <span>مجموع ناخالص فاکتور:</span>
                  <span>{(reviewCost + reviewParts.reduce((sum, p) => sum + (p.price * p.quantity), 0)).toLocaleString('fa-IR')} ریال</span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleApproveSubmit}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 size={14} />
                  تایید قبض و صدور فاکتور
                </button>
                <button
                  type="button"
                  onClick={() => { setIsReviewOpen(false); setSelectedReviewOrder(null); }}
                  className="px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-semibold rounded-lg cursor-pointer"
                >
                  انصراف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN OVERLAY: LIVE TELEMETRY DASHBOARD */}
      {isDashboardFullscreen && (
        <div className="fixed inset-0 bg-slate-950 text-slate-100 z-50 p-6 flex flex-col justify-between select-none overflow-y-auto">
          <div>
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                <div>
                  <h3 className="text-base font-black text-slate-100 font-sans">مرکز پایش تله‌متری و سلامت آسانسورها (نمای فرماندهی)</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">اتصال زنده ماهواره‌ای به تابلو فرمان‌های متصل در سراسر تهران</p>
                </div>
              </div>
              <button 
                onClick={() => setIsDashboardFullscreen(false)}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <X size={14} />
                خروج از تمام‌صفحه
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {buildings.map((b) => {
                const isWorking = b.status === 'active';
                const isWarning = b.status === 'warning';
                
                let statusLabel = isWorking ? 'فعال (نرمال)' : isWarning ? 'نیاز به سرویس' : 'متوقف (خراب)';
                let statusColor = isWorking ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' : isWarning ? 'text-amber-400 border-amber-500/20 bg-amber-500/5' : 'text-rose-400 border-rose-500/20 bg-rose-500/5';
                
                return (
                  <div key={b.id} className={`p-5 rounded-2xl border ${statusColor} space-y-3`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-black text-white">{b.name}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">{b.elevatorType} | {b.floors} طبقه</p>
                      </div>
                      <span className="text-xl">🏢</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-slate-800/50 text-[10px]">
                      <span className="text-slate-400">آخرین پایش:</span>
                      <span className="font-bold">{b.lastServiceDate}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400">وضعیت سنسورها:</span>
                      <span className="font-bold font-sans">OK (100%)</span>
                    </div>
                    <div className="flex items-center justify-center pt-1.5">
                      <span className="text-[11px] font-black">{statusLabel}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 mt-8 flex justify-between items-center text-xs text-slate-500 font-sans">
            <span>سیستم پایش یکپارچه اوج‌رسان v2.5</span>
            <span>بروزرسانی زنده: هر ۱۰ ثانیه یکبار</span>
          </div>
        </div>
      )}

      {/* FULLSCREEN OVERLAY: MAP GEOGRAPHIC WIDGET */}
      {isMapFullscreen && (
        <div className="fixed inset-0 bg-slate-950 text-white z-50 p-6 flex flex-col justify-between select-none">
          <div>
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <MapPin size={22} className="text-indigo-500 animate-pulse" />
                <div>
                  <h3 className="text-base font-black text-slate-100 font-sans">سامانه مکان‌یابی جغرافیایی ناوگان و سازه‌ها (تمام‌صفحه)</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">توزیع ماهواره‌ای زون‌بندی و پایش ترافیک و اعزام پرسنل فنی</p>
                </div>
              </div>
              <button 
                onClick={() => setIsMapFullscreen(false)}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <X size={14} />
                خروج از تمام‌صفحه
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Massive Map block */}
              <div className="lg:col-span-9 bg-slate-900 border border-slate-800 rounded-3xl p-6 relative h-[65vh] overflow-hidden flex flex-col justify-between">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:32px_32px] opacity-20" />
                
                {/* Visual Districts overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="absolute top-[15%] right-[45%] text-[18px] font-bold text-indigo-500/10 uppercase tracking-widest font-sans border border-indigo-500/5 px-6 py-3 rounded-full">منطقه ۱ - شمال تهران</div>
                  <div className="absolute top-[40%] right-[30%] text-[18px] font-bold text-slate-500/10 uppercase tracking-widest font-sans border border-slate-500/5 px-6 py-3 rounded-full">منطقه ۳ - ظفر و الهیه</div>
                  <div className="absolute top-[45%] right-[60%] text-[18px] font-bold text-teal-500/10 uppercase tracking-widest font-sans border border-teal-500/5 px-6 py-3 rounded-full">منطقه ۲ - سعادت آباد</div>
                </div>

                {/* Building Dots on Fullscreen map */}
                {buildings.map((b, idx) => {
                  let topPct = 25 + (idx * 12) % 60;
                  let rightPct = 20 + (idx * 16) % 70;
                  return (
                    <div 
                      key={b.id} 
                      style={{ top: `${topPct}%`, right: `${rightPct}%` }}
                      className="absolute text-center z-10"
                    >
                      <span className={`w-3.5 h-3.5 rounded-full block mx-auto cursor-pointer transition-all duration-300 transform hover:scale-125 shadow-lg ${
                        b.status === 'active' ? 'bg-emerald-500 ring-4 ring-emerald-500/20' :
                        b.status === 'warning' ? 'bg-amber-500 ring-4 ring-amber-500/20' : 'bg-rose-500 ring-4 ring-rose-500/20'
                      }`} />
                      <span className="text-[9px] bg-slate-950/90 border border-slate-800 px-2 py-0.5 rounded-md block mt-1 font-semibold">{b.name}</span>
                    </div>
                  );
                })}

                <div className="z-10 bg-slate-950/80 border border-slate-800 p-3 rounded-2xl max-w-xs self-start">
                  <h4 className="text-[10px] font-black text-indigo-400">نمای فرماندهی - توزیع زون‌ها</h4>
                  <p className="text-[8px] text-slate-400 mt-1">تطبیق بلادرنگ موقعیت جی‌پی‌اس تکنسین‌های سیار با ساختمان‌های تحت قرارداد جهت کاهش زمان طلایی رسیدگی به حوادث.</p>
                </div>
              </div>

              {/* Side legend */}
              <div className="lg:col-span-3 bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-4 text-xs">
                <h4 className="font-bold text-slate-200 border-b border-slate-800 pb-2">فهرست سازه‌ها بر روی نقشه</h4>
                <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
                  {buildings.map((b) => (
                    <div key={b.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">{b.name}</div>
                        <div className="text-[9px] text-slate-400 mt-0.5">زون: {b.zone || 'تعیین نشده'}</div>
                      </div>
                      <span className={`w-2 h-2 rounded-full ${
                        b.status === 'active' ? 'bg-emerald-500' :
                        b.status === 'warning' ? 'bg-amber-500' : 'bg-rose-500'
                      }`} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 mt-4 flex justify-between items-center text-[10px] text-slate-500 font-sans">
            <span>سیستم ناوبری یکپارچه اوج‌رسان v2.5</span>
            <span>سیستم ماهواره‌ای GPS فعال</span>
          </div>
        </div>
      )}

      {/* PRINT PREVIEW / PDF EXPORT MODAL */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <style>{`
            @media print {
              body * {
                visibility: hidden !important;
              }
              #print-area, #print-area * {
                visibility: visible !important;
              }
              #print-area {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                direction: rtl !important;
                background: white !important;
                color: black !important;
              }
              .no-print {
                display: none !important;
              }
            }
          `}</style>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full p-6 text-slate-800 max-h-[90vh] overflow-y-auto flex flex-col justify-between">
            {/* Top Bar for Modal Actions (No Print) */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4 no-print">
              <div>
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <Printer size={16} className="text-indigo-600" />
                  پیش‌نمایش خروجی چاپی و دانلود PDF رسمی
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">سند آماده بارگیری و چاپ رسمی ممهور به مهر شرکت آسانسور اوج‌رسان</p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
                >
                  <Printer size={13} />
                  چاپ مستقیم / ذخیره PDF
                </button>
                <button 
                  onClick={() => setIsPrintModalOpen(false)}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl cursor-pointer transition-colors"
                >
                  انصراف
                </button>
              </div>
            </div>

            {/* Print Area - standard formal document layout */}
            <div id="print-area" className="p-8 border border-slate-300 rounded-2xl bg-white font-sans text-slate-900 space-y-6">
              {/* Document Header Letterhead */}
              <div className="flex justify-between items-center border-b-2 border-slate-900 pb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🔼</span>
                    <h2 className="text-lg font-black tracking-tight text-slate-900 font-sans">شرکت فنی مهندسی اوج‌رسان (سهامی خاص)</h2>
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium">عضو رسمی سندیکای صنایع آسانسور و پله برقی ایران | شماره ثبت: ۳۸۴۹۲۱</p>
                </div>
                <div className="text-left text-[10px] text-slate-500 space-y-1 font-sans">
                  <div>تاریخ گزارش: ۱۴۰۵/۰۴/۱۴</div>
                  <div>شماره سند: OR-{Math.floor(Math.random() * 90000) + 10000}</div>
                  <div>پیوست: دارد</div>
                </div>
              </div>

              {/* Document Title */}
              <div className="text-center py-2 bg-slate-100 border border-slate-200 rounded-xl">
                <h3 className="text-sm font-black tracking-wider text-slate-800">
                  {printType === 'invoices' ? 'گزارش رسمی مالی و لیست فاکتورهای صادره' : 'گزارش جامع آماری و راندمان عملکرد فنی سازه‌ها'}
                </h3>
              </div>

              {/* Document Content */}
              {printType === 'invoices' ? (
                <div className="space-y-4">
                  <p className="text-xs leading-relaxed text-slate-700">
                    بدین‌وسیله به استحضار مدیریت محترم مالی می‌رساند، لیست فاکتورهای صادر شده و دریافتی‌های معلق مربوط به مجتمع‌های مسکونی و تجاری تحت قرارداد به شرح جدول ذیل مکتوب گردیده است. مقتضی است اقدامات مقتضی جهت تسویه مطالبات صورت پذیرد.
                  </p>

                  <table className="w-full text-right text-[11px] border-collapse border border-slate-300">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-300 text-slate-800 font-bold">
                        <th className="border border-slate-300 p-2.5">شناسه فاکتور</th>
                        <th className="border border-slate-300 p-2.5">نام مجتمع / ساختمان</th>
                        <th className="border border-slate-300 p-2.5">مدیریت ساختمان</th>
                        <th className="border border-slate-300 p-2.5">تاریخ صدور</th>
                        <th className="border border-slate-300 p-2.5">مبلغ ناخالص (ریال)</th>
                        <th className="border border-slate-300 p-2.5">وضعیت تسویه</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredInvoices.map((inv) => (
                        <tr key={inv.id} className="border-b border-slate-200 text-slate-700">
                          <td className="border border-slate-300 p-2.5 font-mono font-bold">{inv.id}</td>
                          <td className="border border-slate-300 p-2.5 font-bold">{inv.buildingName}</td>
                          <td className="border border-slate-300 p-2.5">{inv.customerName}</td>
                          <td className="border border-slate-300 p-2.5 font-sans">{inv.date}</td>
                          <td className="border border-slate-300 p-2.5 font-sans font-bold">{inv.amount.toLocaleString('fa-IR')}</td>
                          <td className="border border-slate-300 p-2.5">
                            {inv.status === 'paid' ? '✔️ تسویه کامل' : '❌ بدهکار معلق'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Totals */}
                  <div className="p-4 bg-slate-50 border border-slate-300 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <span className="text-slate-500">تعداد کل اسناد: </span>
                      <strong className="text-slate-900 font-sans">{filteredInvoices.length} فاکتور</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">جمع کل مطالبات وصول شده: </span>
                      <strong className="text-emerald-700 font-sans">{totalRevenue.toLocaleString('fa-IR')} ریال</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">جمع کل معوقات: </span>
                      <strong className="text-red-700 font-sans">{totalOutstanding.toLocaleString('fa-IR')} ریال</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs leading-relaxed text-slate-700">
                    احتراماً، گزارش تحلیلی راندمان کارگاه‌های فعال و توزیع تکنسین‌های آماده‌به‌کار در بازه اخیر جهت استحضار هیئت مدیره شرکت اوج‌رسان به شرح ذیل معروض می‌گردد:
                  </p>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border border-slate-200 rounded-xl space-y-2">
                      <h4 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5">شاخص‌های بهره‌وری ناوگان</h4>
                      <ul className="space-y-1.5 text-[11px] text-slate-600 list-disc list-inside">
                        <li>میانگین زمان طلایی حضور تکنسین در محل حادثه: <strong>۳۴ دقیقه</strong></li>
                        <li>نرخ رضایتمندی مشتریان از خدمات پشتیبانی: <strong>۹۴٪</strong></li>
                        <li>کل آسانسورهای فعال تحت لایسنس: <strong>{buildings.filter(b => b.status === 'active').length} سازه</strong></li>
                        <li>سازه‌های نیازمند اورهال و ارزیابی عیب‌یابی: <strong>{buildings.filter(b => b.status === 'warning').length} مورد</strong></li>
                      </ul>
                    </div>

                    <div className="p-4 border border-slate-200 rounded-xl space-y-2">
                      <h4 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5">آمار توزیع و بالانس زون‌ها</h4>
                      <ul className="space-y-1.5 text-[11px] text-slate-600 list-disc list-inside">
                        <li>منطقه ۱ شمال تهران: <strong>{buildings.filter(b => b.zone === 'منطقه ۱ - شمال تهران').length || 2} سازه</strong></li>
                        <li>منطقه ۳ ظفر و الهیه: <strong>{buildings.filter(b => b.zone === 'منطقه ۳ - ظفر و الهیه').length || 1} سازه</strong></li>
                        <li>منطقه ۲ سعادت آباد: <strong>{buildings.filter(b => b.zone === 'منطقه ۲ - سعادت آباد').length || 1} سازه</strong></li>
                        <li>مجموع پرسنل سیار رادار: <strong>{technicians.length} تکنسین فعال</strong></li>
                      </ul>
                    </div>
                  </div>

                  <table className="w-full text-right text-[11px] border-collapse border border-slate-300 mt-4">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-300 text-slate-800 font-bold">
                        <th className="border border-slate-300 p-2">کارگاه ساختمان</th>
                        <th className="border border-slate-300 p-2">تعداد طبقات</th>
                        <th className="border border-slate-300 p-2">نوع آسانسور</th>
                        <th className="border border-slate-300 p-2">آخرین بازدید</th>
                        <th className="border border-slate-300 p-2">وضعیت سلامت</th>
                      </tr>
                    </thead>
                    <tbody>
                      {buildings.map((b) => (
                        <tr key={b.id} className="border-b border-slate-200 text-slate-700">
                          <td className="border border-slate-300 p-2 font-bold">{b.name}</td>
                          <td className="border border-slate-300 p-2 font-sans">{b.floors}</td>
                          <td className="border border-slate-300 p-2">{b.elevatorType}</td>
                          <td className="border border-slate-300 p-2 font-sans">{b.lastServiceDate}</td>
                          <td className="border border-slate-300 p-2 font-bold">
                            {b.status === 'active' ? '🟢 عادی' : b.status === 'warning' ? '🟡 بازدید فنی' : '🔴 متوقف'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Signature Block */}
              <div className="pt-12 grid grid-cols-2 text-center text-xs font-bold text-slate-800">
                <div className="space-y-12">
                  <span>مسئول امور دفتری و پشتیبانی کارتابل</span>
                  <div className="text-[10px] text-slate-400 font-sans">مهر و امضای اداری</div>
                </div>
                <div className="space-y-12 border-r border-slate-200">
                  <span>مدیریت امور مالی و حسابداری اوج‌رسان</span>
                  <div className="text-[10px] text-slate-400 font-sans">امضاء هیئت مدیره</div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-8 border-t border-slate-300 text-center text-[9px] text-slate-400 font-sans flex justify-between">
                <span>نشانی کارگاه: تهران، خیابان دماوند، برج تجاری باران، طبقه ۴</span>
                <span>تلفن گویای شبانه‌روزی: ۰۲۱-۷۷۸۸۹۹۰۰</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
