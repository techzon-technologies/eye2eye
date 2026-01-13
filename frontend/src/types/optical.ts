// Core types for the OptiVision optical shop management system

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  address?: string;
  age?: number;
  createdAt: Date;
}

export interface EyePrescription {
  sph: string;
  cyl: string;
  axis: string;
  add: string;
  ipd: string;
}

export interface Prescription {
  id: string;
  customerId: string;
  documentNo: string;
  date: Date;
  reasonForVisit: string;
  doctor: string;
  rightEye: EyePrescription;
  leftEye: EyePrescription;
  remarks?: string;
}

export interface InvoiceItem {
  id: string;
  productName: string;
  itemCode: string;
  category: 'frame' | 'lens' | 'accessory' | 'service';
  quantity: number;
  rate: number;
  discountPercent: number;
  taxPercent: number;
  amount: number;
  productId?: string;
  returnedQuantity?: number; // Added to track returns
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  customerId: string;
  prescriptionId?: string;
  date: Date;
  salesPerson: string;
  branchId?: string;
  branch: string;
  items: InvoiceItem[];
  subtotal: number;
  totalDiscount: number;
  totalTax: number;
  netAmount: number;
  paymentMethod: 'cash' | 'card' | 'upi' | 'bank_transfer' | 'credit';
  status: 'pending' | 'completed' | 'cancelled' | 'returned' | 'partially_returned';
  customer?: Customer;
}

export interface Product {
  id: string;
  name: string;
  code: string;
  category: 'frame' | 'lens' | 'accessory' | 'service';
  price: number;
  taxPercent: number;
  stock: number;
  branchStock?: BranchStock[];
}

export interface Branch {
  id: string;
  name: string;
  city: string;
  area: string;
  address: string;
  phone: string;
  isActive: boolean;
}

export interface BranchStock {
  branchId: string;
  branchName: string;
  city: string;
  area: string;
  quantity: number;
}

export interface ShopSettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  gstNo: string;
  taxRate: number;
  currency: string;
}

export type ServiceStatus = 'pending' | 'in_progress' | 'completed' | 'delivered' | 'cancelled';

export interface Service {
  id: string;
  customerId: string;
  customerName?: string;
  customerMobile?: string;
  customerEmail?: string;
  serviceNo: string;
  receivedDate: string;
  expectedDeliveryDate?: string;
  itemName: string;
  issueDescription?: string;
  technicianNotes?: string;
  status: ServiceStatus;
  estimatedCost: number;
  advancePaid: number;
  finalCost: number;
  invoiceId?: string;
  invoiceNo?: string;
  createdAt: string;
}
