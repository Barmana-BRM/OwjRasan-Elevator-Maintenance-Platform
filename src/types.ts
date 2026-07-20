export interface Part {
  id: string;
  name: string;
  price: number; // in Tomans
  quantity: number;
}

export interface ServiceOrder {
  id: string;
  buildingId: string;
  buildingName: string;
  customerName: string;
  technicianId: string;
  technicianName: string;
  type: 'periodic' | 'emergency' | 'repair'; // سرویس دوره‌ای، اضطراری، تعمیرات
  status: 'assigned' | 'in_progress' | 'completed_by_tech' | 'approved' | 'paid';
  date: string;
  timeSlot?: string;
  description: string;
  technicianNotes?: string;
  usedParts: Part[];
  serviceCost: number;
  startTime?: string;
  endTime?: string;
  images: string[];
  video?: string;
  clientSignature?: string; // Base64 or Text representation
  invoiceId?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface Building {
  id: string;
  name: string;
  address: string;
  customerName: string;
  customerPhone: string;
  elevatorType: string;
  floors: number;
  lastServiceDate: string;
  nextServiceDate: string;
  status: 'active' | 'warning' | 'inactive';
  lat?: number;
  lng?: number;
  zone?: string;
}

export interface Technician {
  id: string;
  name: string;
  phone: string;
  specialty: string;
  avatar: string;
  status: 'online' | 'busy' | 'offline';
  completedTasksCount: number;
  rating: number;
  lat: number;
  lng: number;
}

export interface Invoice {
  id: string;
  serviceOrderId: string;
  buildingName: string;
  customerName: string;
  amount: number;
  date: string;
  status: 'pending' | 'paid';
  tax: number;
  discount: number;
  dueDate: string;
}

export interface Contract {
  id: string;
  buildingName: string;
  customerName: string;
  startDate: string;
  endDate: string;
  price: number;
  status: 'active' | 'expired' | 'pending';
  fileUrl?: string;
}

export interface Ticket {
  id: string;
  buildingName: string;
  title: string;
  message: string;
  status: 'open' | 'pending' | 'resolved';
  date: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  role: 'office' | 'tech' | 'customer';
  read: boolean;
}
