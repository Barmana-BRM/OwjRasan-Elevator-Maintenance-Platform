import React, { useState, useEffect } from 'react';
import { 
  INITIAL_BUILDINGS, INITIAL_TECHNICIANS, INITIAL_SERVICE_ORDERS, 
  INITIAL_INVOICES, INITIAL_CONTRACTS, INITIAL_TICKETS, INITIAL_NOTIFICATIONS 
} from './data';
import { Building, Technician, ServiceOrder, Invoice, Contract, Part, Ticket, Notification } from './types';
import OfficePanel from './components/OfficePanel';
import TechnicianPanel from './components/TechnicianPanel';
import CustomerPanel from './components/CustomerPanel';
import DiagnosticsSandbox from './components/DiagnosticsSandbox';
import HandoffDocs from './components/HandoffDocs';
import { DashboardSkeleton, TableSkeleton, CardListSkeleton, MapSkeleton } from './components/Skeleton';
import { 
  Building2, Wrench, Shield, ClipboardList, Cpu, BookOpen, AlertCircle, 
  CheckCircle2, Bell, Sparkles, HelpCircle, Layers, CreditCard, ChevronLeft, GitBranch, User
} from 'lucide-react';

export default function App() {
  // Main states
  const [buildings, setBuildings] = useState<Building[]>(INITIAL_BUILDINGS);
  const [technicians, setTechnicians] = useState<Technician[]>(INITIAL_TECHNICIANS);
  const [serviceOrders, setServiceOrders] = useState<ServiceOrder[]>(INITIAL_SERVICE_ORDERS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [contracts, setContracts] = useState<Contract[]>(INITIAL_CONTRACTS);
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);

  // Active Main Tab
  const [activeTab, setActiveTab] = useState<'office' | 'tech' | 'customer' | 'ai' | 'docs'>('office');
  const [isLoadingMainTab, setIsLoadingMainTab] = useState(false);

  useEffect(() => {
    setIsLoadingMainTab(true);
    const timer = setTimeout(() => {
      setIsLoadingMainTab(false);
    }, 400); // 400ms transition loading
    return () => clearTimeout(timer);
  }, [activeTab]);

  // Interactive Live Toasts (alerts)
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'success' | 'info' | 'error' }[]>([]);

  const addToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  // State modification handlers matching workflow
  
  // 1. Office Manager assigns a new service
  const handleCreateService = (newOrder: Omit<ServiceOrder, 'id' | 'status' | 'usedParts' | 'serviceCost' | 'images'>) => {
    const nextId = `so-${100 + serviceOrders.length + 1}`;
    const order: ServiceOrder = {
      ...newOrder,
      id: nextId,
      status: 'assigned',
      usedParts: [],
      serviceCost: 650000, // Default base cost
      images: [],
    };

    setServiceOrders((prev) => [order, ...prev]);
    
    // Add Notification for Tech
    const newNotif: Notification = {
      id: `n-${Date.now()}`,
      title: 'مأموریت جدید ارجاع شد',
      message: `سفارش سرویس جدید برای مجتمع ${order.buildingName} به شما واگذار شد.`,
      time: 'هم‌اکنون',
      role: 'tech',
      read: false
    };
    setNotifications((prev) => [newNotif, ...prev]);

    // Also update technician status to busy if online
    setTechnicians(prev => prev.map(t => t.id === order.technicianId ? { ...t, status: 'busy' } : t));

    addToast(`📅 مأموریت جدید ثبت و با موفقیت به تکنسین (${order.technicianName}) تخصیص داده شد!`, 'success');
  };

  // 1b. Office Manager adds a new building
  const handleAddBuilding = (newBld: Omit<Building, 'id'>) => {
    const nextId = `b-${buildings.length + 1}`;
    const bld: Building = {
      ...newBld,
      id: nextId
    };
    setBuildings((prev) => [...prev, bld]);
    addToast(`🏢 ساختمان "${bld.name}" با موفقیت در پایگاه داده پلتفرم ثبت شد.`, 'success');
  };

  // 2. Technician starts the service
  const handleStartService = (id: string, startTime: string) => {
    setServiceOrders((prev) =>
      prev.map((so) => (so.id === id ? { ...so, status: 'in_progress', startTime } : so))
    );
    
    // Update active technician to busy
    const order = serviceOrders.find(so => so.id === id);
    if (order) {
      setTechnicians(prev => prev.map(t => t.id === order.technicianId ? { ...t, status: 'busy' } : t));
    }

    addToast('🛠️ ثبت شروع عملیات سرویس با موفقیت انجام شد! وضعیت به «در حال کار» تغییر یافت.', 'info');
  };

  // 3. Technician finishes and submits report
  const handleSubmitReport = (id: string, notes: string, parts: Part[], signature: string, endTime: string) => {
    setServiceOrders((prev) =>
      prev.map((so) =>
        so.id === id
          ? {
              ...so,
              status: 'completed_by_tech',
              technicianNotes: notes,
              usedParts: parts,
              clientSignature: signature,
              endTime,
              images: ['https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=400&auto=format&fit=crop'],
            }
          : so
      )
    );

    // Add notification for Office Manager
    const order = serviceOrders.find(so => so.id === id);
    const newNotif: Notification = {
      id: `n-${Date.now()}`,
      title: 'گزارش کارگاه تکنسین',
      message: `قبض سرویس ${order?.buildingName} توسط تکنسین تکمیل شد و منتظر تایید است.`,
      time: 'هم‌اکنون',
      role: 'office',
      read: false
    };
    setNotifications((prev) => [newNotif, ...prev]);

    // Free the technician back to online
    if (order) {
      setTechnicians(prev => prev.map(t => t.id === order.technicianId ? { ...t, status: 'online' } : t));
    }

    addToast('⚙️ گزارش فنی با موفقیت ثبت و به صف بررسی مسئول دفتر منتقل شد!', 'success');
  };

  // 4. Office Manager approves the report and creates an invoice
  const handleApproveService = (id: string, serviceCost: number, parts: Part[]) => {
    const invoiceId = `inv-${100 + invoices.length + 1}`;
    
    setServiceOrders((prev) =>
      prev.map((so) => (so.id === id ? { ...so, status: 'approved', serviceCost, usedParts: parts, invoiceId } : so))
    );

    const order = serviceOrders.find(so => so.id === id);
    if (order) {
      // Calculate total amount
      const partsCost = parts.reduce((sum, p) => sum + (p.price * p.quantity), 0);
      const totalAmount = serviceCost + partsCost;

      // Create new invoice
      const newInvoice: Invoice = {
        id: invoiceId,
        serviceOrderId: id,
        buildingName: order.buildingName,
        customerName: order.customerName,
        amount: totalAmount,
        date: '۱۴۰۵/۰۴/۰۵',
        status: 'pending',
        tax: 0,
        discount: 0,
        dueDate: '۱۴۰۵/۰۴/۲۰',
      };

      setInvoices((prev) => [newInvoice, ...prev]);

      // Add Notification for Customer
      const newNotif: Notification = {
        id: `n-${Date.now()}`,
        title: 'فاکتور جدید صادر شد',
        message: `فاکتور تاییدیه فنی برای مجتمع ${order.buildingName} صادر گردید. مهلت پرداخت: ۱۴۰۵/۰۴/۲۰`,
        time: 'هم‌اکنون',
        role: 'customer',
        read: false
      };
      setNotifications((prev) => [newNotif, ...prev]);
    }

    addToast('💳 قبض فنی تایید نهایی شد و فاکتور مالی آن به صورت اتوماتیک صادر گردید!', 'success');
  };

  // 5. Customer pays online
  const handlePayInvoice = (invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === invoiceId ? { ...inv, status: 'paid' } : inv))
    );

    const invoice = invoices.find(inv => inv.id === invoiceId);
    if (invoice) {
      // Update corresponding service order status to paid
      setServiceOrders((prev) =>
        prev.map((so) => (so.invoiceId === invoiceId ? { ...so, status: 'paid' } : so))
      );

      // Add Notification for Office Manager
      const newNotif: Notification = {
        id: `n-${Date.now()}`,
        title: 'دریافت آنلاین وجه فاکتور',
        message: `مشتری ${invoice.customerName} فاکتور شماره ${invoiceId} را تسویه کرد.`,
        time: 'هم‌اکنون',
        role: 'office',
        read: false
      };
      setNotifications((prev) => [newNotif, ...prev]);
    }

    addToast('✅ پرداخت اینترنتی موفق! فاکتور به عنوان «تسویه شده» به‌روزرسانی شد.', 'success');
  };

  // 6. Customer submits emergency fault request
  const handleFaultRequest = (buildingId: string, description: string) => {
    const nextId = `so-${100 + serviceOrders.length + 1}`;
    const bld = buildings.find(b => b.id === buildingId);
    
    if (bld) {
      const order: ServiceOrder = {
        id: nextId,
        buildingId,
        buildingName: bld.name,
        customerName: bld.customerName,
        technicianId: 't-1', // Default first tech, ready to be reassigned
        technicianName: technicians[0].name,
        type: 'emergency',
        status: 'assigned', // Goes into workflow
        date: '۱۴۰۵/۰۴/۰۵',
        description: `[درخواست اضطراری مشتری]: ${description}`,
        usedParts: [],
        serviceCost: 650000,
        images: [],
        priority: 'critical'
      };

      setServiceOrders((prev) => [order, ...prev]);

      // Add Notification for Office Manager
      const newNotif: Notification = {
        id: `n-${Date.now()}`,
        title: 'خرابی اضطراری جدید',
        message: `مشتری ساختمان ${bld.name} یک مورد خرابی اضطراری ثبت کرد!`,
        time: 'هم‌اکنون',
        role: 'office',
        read: false
      };
      setNotifications((prev) => [newNotif, ...prev]);

      addToast('🚨 اعلام خرابی اضطراری شما به دفتر فرستاده شد. تکنسین به زودی به آدرس اعزام می‌شود.', 'error');
    }
  };

  // 7. Customer submits support ticket
  const handleTicketSubmit = (buildingName: string, title: string, message: string) => {
    const newTkt: Ticket = {
      id: `tkt-${200 + tickets.length + 1}`,
      buildingName,
      title,
      message,
      status: 'open',
      date: '۱۴۰۵/۰۴/۰۵'
    };

    setTickets((prev) => [newTkt, ...prev]);

    addToast('✉️ تیکت پشتیبانی شما با موفقیت ارسال شد و در نوبت بررسی قرار گرفت.', 'info');
  };

  // 8. Update building status
  const handleUpdateBuildingStatus = (buildingId: string, status: 'active' | 'warning' | 'inactive') => {
    setBuildings(prev => prev.map(b => b.id === buildingId ? { ...b, status } : b));
    addToast(`⚙️ وضعیت سلامت آسانسور ساختمان به «${
      status === 'active' ? 'در حال کار' :
      status === 'warning' ? 'نیاز به سرویس' : 'در انتظار قطعه'
    }» تغییر یافت.`, 'info');
  };

  // 9. Update building zone
  const handleUpdateBuildingZone = (buildingId: string, zone: string) => {
    setBuildings(prev => prev.map(b => b.id === buildingId ? { ...b, zone } : b));
    addToast(`🏢 محدوده جغرافیایی ساختمان با موفقیت به «${zone}» منتقل شد.`, 'success');
  };

  // 10. Automated Notification Dispatcher
  const handleDispatchAutoReminders = () => {
    let count = 0;
    const newNotifications: Notification[] = [];

    buildings.forEach(b => {
      const isDueSoon = b.status === 'warning' || b.nextServiceDate.includes('۰۴/۱۵') || b.nextServiceDate.includes('۰۴/۲۸') || b.nextServiceDate.includes('۰۵/۰۳');
      const exists = notifications.some(n => n.role === 'customer' && n.message.includes(b.name) && n.title.includes('یادآوری'));
      
      if (isDueSoon && !exists) {
        newNotifications.push({
          id: `n-auto-srv-${b.id}-${Date.now()}`,
          title: '⚠️ یادآوری سررسید سرویس دوره‌ای',
          message: `مالک محترم مجتمع ${b.name}، تاریخ سررسید سرویس دوره‌ای آسانسور شما (${b.nextServiceDate}) نزدیک است. لطفاً جهت هماهنگی با دفتر تماس حاصل فرمایید.`,
          time: 'هم‌اکنون',
          role: 'customer',
          read: false
        });
        count++;
      }
    });

    contracts.forEach(c => {
      const isExpiringSoon = c.endDate.includes('۰۴/۱۰') || c.status === 'pending';
      const exists = notifications.some(n => n.role === 'customer' && n.message.includes(c.buildingName) && n.title.includes('قرارداد'));
      
      if (isExpiringSoon && !exists) {
        newNotifications.push({
          id: `n-auto-ctr-${c.id}-${Date.now()}`,
          title: '📜 هشدار پایان مهلت قرارداد',
          message: `جناب آقای/سرکار خانم ${c.customerName}، قرارداد نگهداری مجتمع ${c.buildingName} در تاریخ ${c.endDate} به پایان می‌رسد. جهت تمدید آنلاین اقدام نمایید.`,
          time: 'هم‌اکنون',
          role: 'customer',
          read: false
        });
        count++;
      }
    });

    if (count > 0) {
      setNotifications(prev => [...newNotifications, ...prev]);
      addToast(`🔔 سیستم هوشمند: تعداد ${count} اعلان یادآوری خودکار با موفقیت صادر و برای مشتریان ارسال شد.`, 'success');
    } else {
      addToast('🔔 سیستم هوشمند: تمامی یادآوری‌ها قبلاً ارسال شده‌اند و مورد جدیدی یافت نشد.', 'info');
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-indigo-600 selection:text-white pb-12">
      
      {/* Toast Alert Banner Stack */}
      <div className="fixed top-4 left-4 z-50 space-y-2 max-w-sm w-full">
        {toasts.map((toast) => (
          <div 
            key={toast.id} 
            className={`p-4 rounded-2xl shadow-md border text-xs font-semibold flex items-start gap-2.5 animate-slide-left ${
              toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' :
              toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-900' :
              'bg-indigo-50 border-indigo-100 text-indigo-900'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" /> : 
             toast.type === 'error' ? <AlertCircle size={16} className="text-red-600 shrink-0 mt-0.5" /> :
             <Sparkles size={16} className="text-indigo-600 shrink-0 mt-0.5" />}
            <div>{toast.message}</div>
          </div>
        ))}
      </div>

      {/* Main Professional Header bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg font-sans shadow-sm">
              ↑↓
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-950 tracking-tight">سامانه جامع آسانسور اوج‌رسان</h1>
                <span className="text-[9px] px-2 py-0.5 bg-indigo-50 text-indigo-700 font-bold rounded-full border border-indigo-100">Enterprise SaaS</span>
              </div>
              <p className="text-[10px] text-slate-400 font-sans mt-0.5">سیستم یکپارچه مدیریت ماژولار سرویس، نگهداری و تعمیرات (آرتریت)</p>
            </div>
          </div>

          {/* Role Navigation and Tool Tabs */}
          <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setActiveTab('office')}
              className={`px-3.5 py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'office' ? 'bg-white text-indigo-600 shadow-xs border border-slate-200/50' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Building2 size={13} />
              مسئول دفتر
            </button>
            <button
              onClick={() => setActiveTab('tech')}
              className={`px-3.5 py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'tech' ? 'bg-white text-indigo-600 shadow-xs border border-slate-200/50' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Wrench size={13} />
              تکنسین فعال
            </button>
            <button
              onClick={() => setActiveTab('customer')}
              className={`px-3.5 py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'customer' ? 'bg-white text-indigo-600 shadow-xs border border-slate-200/50' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <User size={13} />
              مشتری (مالک)
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className={`px-3.5 py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'ai' ? 'bg-white text-indigo-600 shadow-xs border border-slate-200/50' : 'text-slate-500 hover:text-indigo-900 hover:bg-slate-50'
              }`}
            >
              <Sparkles size={13} className="text-amber-500" />
              عیب‌یابی AI
            </button>
            <button
              onClick={() => setActiveTab('docs')}
              className={`px-3.5 py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'docs' ? 'bg-white text-indigo-600 shadow-xs border border-slate-200/50' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Layers size={13} />
              تحویل فنی
            </button>
          </div>
        </div>
      </header>

      {/* Interactive Workflow Visual Guide */}
      <div className="bg-slate-900 text-slate-300 py-4 px-4 border-b border-slate-800 hidden lg:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs font-sans text-slate-400">
          <div className="flex items-center gap-2">
            <GitBranch size={14} className="text-amber-400" />
            <span className="font-bold text-slate-200">جریان‌کار چرخه‌ای (Workflow Loop):</span>
          </div>
          
          <div className="flex items-center gap-4">
            <span className={`flex items-center gap-1.5 font-medium ${activeTab === 'office' ? 'text-white font-bold' : ''}`}>
              <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-[10px] font-bold">۱</span>
              ثبت سرویس و ارجاع
            </span>
            <ChevronLeft size={12} className="text-slate-600" />

            <span className={`flex items-center gap-1.5 font-medium ${activeTab === 'tech' ? 'text-white font-bold' : ''}`}>
              <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-[10px] font-bold">۲</span>
              مراجعه و ثبت شروع کار
            </span>
            <ChevronLeft size={12} className="text-slate-600" />

            <span className={`flex items-center gap-1.5 font-medium ${activeTab === 'tech' ? 'text-white font-bold' : ''}`}>
              <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-[10px] font-bold">۳</span>
              ثبت قطعات و امضا
            </span>
            <ChevronLeft size={12} className="text-slate-600" />

            <span className={`flex items-center gap-1.5 font-medium ${activeTab === 'office' ? 'text-white font-bold' : ''}`}>
              <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-[10px] font-bold">۴</span>
              تایید قبض و فاکتور
            </span>
            <ChevronLeft size={12} className="text-slate-600" />

            <span className={`flex items-center gap-1.5 font-medium ${activeTab === 'customer' ? 'text-white font-bold' : ''}`}>
              <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-[10px] font-bold">۵</span>
              پرداخت آنلاین فاکتور
            </span>
          </div>

          <div className="text-[10px] bg-slate-800 border border-slate-700 text-slate-300 px-2.5 py-1 rounded-lg">
            شبیه‌ساز سناریو فعال است
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 flex-1 w-full">
        {isLoadingMainTab ? (
          <div>
            {activeTab === 'office' && <DashboardSkeleton />}
            {activeTab === 'tech' && <CardListSkeleton count={4} />}
            {activeTab === 'customer' && <DashboardSkeleton />}
            {activeTab === 'ai' && <MapSkeleton />}
            {activeTab === 'docs' && <TableSkeleton rows={6} cols={4} />}
          </div>
        ) : (
          <>
            {/* OFFICE PANEL */}
            {activeTab === 'office' && (
              <OfficePanel
                buildings={buildings}
                technicians={technicians}
                serviceOrders={serviceOrders}
                invoices={invoices}
                contracts={contracts}
                tickets={tickets}
                notifications={notifications}
                onCreateService={handleCreateService}
                onApproveService={handleApproveService}
                onAddBuilding={handleAddBuilding}
                onUpdateBuildingStatus={handleUpdateBuildingStatus}
                onUpdateBuildingZone={handleUpdateBuildingZone}
                onDispatchAutoReminders={handleDispatchAutoReminders}
              />
            )}

            {/* TECHNICIAN PANEL */}
            {activeTab === 'tech' && (
              <TechnicianPanel
                technicians={technicians}
                serviceOrders={serviceOrders}
                onStartService={handleStartService}
                onSubmitReport={handleSubmitReport}
              />
            )}

            {/* CUSTOMER PANEL */}
            {activeTab === 'customer' && (
              <CustomerPanel
                buildings={buildings}
                serviceOrders={serviceOrders}
                invoices={invoices}
                contracts={contracts}
                tickets={tickets}
                notifications={notifications}
                onPayInvoice={handlePayInvoice}
                onSubmitFaultRequest={handleFaultRequest}
                onSubmitTicket={handleTicketSubmit}
              />
            )}

            {/* AI DIAGNOSTICS SANDBOX */}
            {activeTab === 'ai' && (
              <DiagnosticsSandbox />
            )}

            {/* PROJECT HANDOFF AND ARCHITECTURE */}
            {activeTab === 'docs' && (
              <HandoffDocs />
            )}
          </>
        )}
      </main>

      {/* Persistent Bottom Bar for Simulator Actions */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-neutral-200 py-3 px-4 z-40 flex justify-between items-center text-xs font-sans text-neutral-500">
        <div>
          <span>ایمیل شبیه‌سازی: </span>
          <strong className="text-neutral-900">azmpayalife@gmail.com</strong>
        </div>
        <div className="flex gap-4">
          <span>وضعیت سیستم: <strong className="text-emerald-600 font-sans">تست پایدار</strong></span>
          <span>نسخه: <strong className="text-neutral-900 font-sans">v1.2.0-Beta</strong></span>
        </div>
      </div>

    </div>
  );
}
