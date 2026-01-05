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
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  customerId: string;
  prescriptionId?: string;
  date: Date;
  salesPerson: string;
  branch: string;
  items: InvoiceItem[];
  subtotal: number;
  totalDiscount: number;
  totalTax: number;
  netAmount: number;
  paymentMethod: 'cash' | 'card' | 'upi' | 'bank_transfer' | 'credit';
  status: 'pending' | 'completed' | 'cancelled';
}

export interface Product {
  id: string;
  name: string;
  code: string;
  category: 'frame' | 'lens' | 'accessory' | 'service';
  price: number;
  taxPercent: number;
  stock: number;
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
