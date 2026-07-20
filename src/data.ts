import { Building, Technician, ServiceOrder, Contract, Invoice, Ticket, Notification } from './types';

export const INITIAL_BUILDINGS: Building[] = [
  {
    id: 'b-1',
    name: 'مجتمع مسکونی رویال',
    address: 'تهران، سعادت‌آباد، خیابان علامه طباطبایی، پلاک ۴۲',
    customerName: 'مهندس علوی',
    customerPhone: '09121111111',
    elevatorType: 'کششی گیرلس (لوکس)',
    floors: 12,
    lastServiceDate: '۱۴۰۵/۰۴/۰۱',
    nextServiceDate: '۱۴۰۵/۰۵/۰۱',
    status: 'active',
    lat: 35.79,
    lng: 51.37,
    zone: 'منطقه ۲ (شمال غرب)',
  },
  {
    id: 'b-2',
    name: 'برج اداری الماس',
    address: 'تهران، خیابان ولیعصر، نرسیده به میدان ونک، برج الماس',
    customerName: 'آقای رضایی (مدیریت برج)',
    customerPhone: '09122222222',
    elevatorType: 'روم‌لس MRL پرسرعت',
    floors: 24,
    lastServiceDate: '۱۴۰۵/۰۴/۰۳',
    nextServiceDate: '۱۴۰۵/۰۵/۰۳',
    status: 'warning', // Needs repair or has pending fault
    lat: 35.76,
    lng: 51.42,
    zone: 'منطقه ۳ (شمال)',
  },
  {
    id: 'b-3',
    name: 'ساختمان پزشکان سینا',
    address: 'تهران، بلوار کشاورز، روبروی بیمارستان امام خمینی، پلاک ۱۱۰',
    customerName: 'دکتر احمدی',
    customerPhone: '09123333333',
    elevatorType: 'هیدرولیک (بیماربر)',
    floors: 6,
    lastServiceDate: '۱۴۰۵/۰۳/۲۸',
    nextServiceDate: '۱۴۰۵/۰۴/۲۸',
    status: 'active',
    lat: 35.71,
    lng: 51.39,
    zone: 'منطقه ۶ (مرکز)',
  },
  {
    id: 'b-4',
    name: 'مجتمع مسکونی نگین',
    address: 'تهران، تهرانپارس، خیابان جشنواره، کوچه لاله، پلاک ۱۵',
    customerName: 'خانم سلیمانی',
    customerPhone: '09124444444',
    elevatorType: 'کششی گیربکس‌دار',
    floors: 8,
    lastServiceDate: '۱۴۰۵/۰۳/۱۵',
    nextServiceDate: '۱۴۰۵/۰۴/۱۵',
    status: 'active',
    lat: 35.74,
    lng: 51.48,
    zone: 'منطقه ۴ (شرق)',
  },
  {
    id: 'b-5',
    name: 'برج میلاد (بخش اداری)',
    address: 'تهران، بزرگراه همت، خروجی اختصاصی برج میلاد',
    customerName: 'مدیریت تدارکات برج',
    customerPhone: '09125555555',
    elevatorType: 'کابین دوطبقه هیدرولیک سنگین',
    floors: 4,
    lastServiceDate: '۱۴۰۵/۰۴/۰۴',
    nextServiceDate: '۱۴۰۵/۰۵/۰۴',
    status: 'inactive', // Shut down or under emergency repair
    lat: 35.74,
    lng: 51.36,
    zone: 'منطقه ۲ (غرب)',
  }
];

export const INITIAL_TECHNICIANS: Technician[] = [
  {
    id: 't-1',
    name: 'حمید محسنی',
    phone: '09351001010',
    specialty: 'آسانسورهای گیرلس و روم‌لس MRL',
    avatar: '👨‍🔧',
    status: 'online',
    completedTasksCount: 142,
    rating: 4.9,
    lat: 35.78,
    lng: 51.41,
  },
  {
    id: 't-2',
    name: 'کامران مرادی',
    phone: '09352002020',
    specialty: 'آسانسورهای هیدرولیک و سنگین',
    avatar: '👨‍🔧',
    status: 'busy',
    completedTasksCount: 98,
    rating: 4.7,
    lat: 35.72,
    lng: 51.37,
  },
  {
    id: 't-3',
    name: 'امیرحسین باقری',
    phone: '09353003030',
    specialty: 'آسانسورهای کششی و مکانیکی',
    avatar: '👨‍🔧',
    status: 'online',
    completedTasksCount: 210,
    rating: 4.8,
    lat: 35.75,
    lng: 51.45,
  },
  {
    id: 't-4',
    name: 'احسان راد',
    phone: '09354004040',
    specialty: 'عیب‌یابی برد الکترونیکی و اورهال',
    avatar: '👨‍🔧',
    status: 'offline',
    completedTasksCount: 167,
    rating: 4.9,
    lat: 35.70,
    lng: 51.40,
  }
];

export const INITIAL_SERVICE_ORDERS: ServiceOrder[] = [
  {
    id: 'so-101',
    buildingId: 'b-1',
    buildingName: 'مجتمع مسکونی رویال',
    customerName: 'مهندس علوی',
    technicianId: 't-1',
    technicianName: 'حمید محسنی',
    type: 'periodic',
    status: 'paid',
    date: '۱۴۰۵/۰۴/۰۱',
    description: 'سرویس دوره‌ای ماهانه، آچارکشی کابین، روغن‌کاری ریل‌ها، بررسی ایمنی ترمز پاراشوت و میکروسوئیچ‌ها.',
    technicianNotes: 'تمامی بخش‌ها بررسی شد. سیستم ترمز پاراشوت در وضعیت عالی قرار دارد. روغن هیدرولیک جک روان‌کاری شد.',
    usedParts: [
      { id: 'p-3', name: 'روغن ریل ۱ لیتری بهران', price: 180000, quantity: 1 }
    ],
    serviceCost: 650000,
    startTime: '۰۹:۱۵',
    endTime: '۱۰:۴۵',
    images: ['https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=400&auto=format&fit=crop'],
    video: 'report_video_b1.mp4',
    clientSignature: 'مهندس علوی - امضا دیجیتال',
    invoiceId: 'inv-101',
    priority: 'low'
  },
  {
    id: 'so-102',
    buildingId: 'b-2',
    buildingName: 'برج اداری الماس',
    customerName: 'آقای رضایی (مدیریت برج)',
    technicianId: 't-2',
    technicianName: 'کامران مرادی',
    type: 'emergency',
    status: 'completed_by_tech', // Ready for manager's review
    date: '۱۴۰۵/۰۴/۰۵',
    description: 'خرابی ناگهانی: لرزش شدید کابین هنگام حرکت بین طبقات ۱۰ و ۱۱ و تولید صدای غیرعادی.',
    technicianNotes: 'علت صدای شدید خرابی کفشک‌های کابین دوقلو بود. کفشک‌های ساییده شده کاملاً تعویض شدند و ریلاژ مجدد انجام شد. سیستم روان‌کاری ریل‌ها شارژ شد.',
    usedParts: [
      { id: 'p-5', name: 'کفشک کابین آسانسور T9', price: 180000, quantity: 4 },
      { id: 'p-3', name: 'روغن ریل ۱ لیتری بهران', price: 180000, quantity: 2 }
    ],
    serviceCost: 1200000,
    startTime: '۱۴:۰۰',
    endTime: '۱۶:۳۰',
    images: ['https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=400&auto=format&fit=crop'],
    video: 'report_video_b2.mp4',
    clientSignature: 'رضایی - امضا در محل',
    priority: 'high'
  },
  {
    id: 'so-103',
    buildingId: 'b-3',
    buildingName: 'ساختمان پزشکان سینا',
    customerName: 'دکتر احمدی',
    technicianId: 't-3',
    technicianName: 'امیرحسین باقری',
    type: 'periodic',
    status: 'assigned', // Newly assigned, technician needs to start
    date: '۱۴۰۵/۰۴/۰۵',
    description: 'سرویس ماهانه منظم، تست سنسور درب چشمی (فتوسل) و تنظیم دور تند و کند موتور الکترونیکی.',
    usedParts: [],
    serviceCost: 650000,
    images: [],
    priority: 'medium'
  }
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'inv-101',
    serviceOrderId: 'so-101',
    buildingName: 'مجتمع مسکونی رویال',
    customerName: 'مهندس علوی',
    amount: 830000, // 650,000 service + 180,000 part
    date: '۱۴۰۵/۰۴/۰۱',
    status: 'paid',
    tax: 0,
    discount: 0,
    dueDate: '۱۴۰۵/۰۴/۱۵',
  }
];

export const INITIAL_CONTRACTS: Contract[] = [
  {
    id: 'c-1',
    buildingName: 'مجتمع مسکونی رویال',
    customerName: 'مهندس علوی',
    startDate: '۱۴۰۵/۰۱/۰۱',
    endDate: '۱۴۰۶/۰۱/۰1',
    price: 7800000, // Annual contract
    status: 'active',
  },
  {
    id: 'c-2',
    buildingName: 'برج اداری الماس',
    customerName: 'آقای رضایی (مدیریت برج)',
    startDate: '۱۴۰۵/۰۲/۱۵',
    endDate: '۱۴۰۶/۰۲/۱۵',
    price: 18500000,
    status: 'active',
  },
  {
    id: 'c-3',
    buildingName: 'ساختمان پزشکان سینا',
    customerName: 'دکتر احمدی',
    startDate: '۱۴۰۴/۰۴/۱۰',
    endDate: '۱۴۰۵/۰۴/۱۰',
    price: 7200000,
    status: 'active', // Expiring very soon!
  }
];

export const INITIAL_TICKETS: Ticket[] = [
  {
    id: 'tkt-201',
    buildingName: 'برج اداری الماس',
    title: 'خرابی دکمه احضار طبقه ۵',
    message: 'سلام. کلید شستی احضار در طبقه ۵ فشرده می‌شود اما چراغ آن روشن نمی‌شود و کابین هم احضار نمی‌شود. لطفاً بررسی کنید.',
    status: 'open',
    date: '۱۴۰۵/۰۴/۰۴',
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'n-1',
    title: 'سرویس جدید تخصیص یافت',
    message: 'سرویس دوره‌ای ساختمان پزشکان سینا به شما واگذار شد.',
    time: '۱۰ دقیقه پیش',
    role: 'tech',
    read: false,
  },
  {
    id: 'n-2',
    title: 'تکمیل قبض توسط تکنسین',
    message: 'کامران مرادی قبض سرویس برج الماس را ارسال کرد و در انتظار تایید شماست.',
    time: '۳۰ دقیقه پیش',
    role: 'office',
    read: false,
  },
  {
    id: 'n-3',
    title: 'قرارداد سالانه فعال شد',
    message: 'قرارداد نگهداری و پشتیبانی مجتمع رویال تایید نهایی شد.',
    time: '۲ روز پیش',
    role: 'customer',
    read: true,
  }
];

export const AVAILABLE_PARTS = [
  { id: 'p-1', name: 'دیکتاتور درب آسانسور اونسا', price: 450000 },
  { id: 'p-2', name: 'سیم بکسل گوستاولف نمره ۱۰ (هر متر)', price: 120000 },
  { id: 'p-3', name: 'روغن ریل ۱ لیتری بهران', price: 180000 },
  { id: 'p-4', name: 'مگنت درب آسانسور شهاب', price: 850000 },
  { id: 'p-5', name: 'کفشک کابین آسانسور T9', price: 180000 },
  { id: 'p-6', name: 'برد درب اتوماتیک سلکوم', price: 3200000 },
  { id: 'p-7', name: 'فتوسل چشمی پرده‌ای آسانسور وگا', price: 1450000 },
  { id: 'p-8', name: 'فنر درب آسانسور خارجی', price: 95000 }
];
