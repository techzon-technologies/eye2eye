import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Customer, Prescription, Invoice, ShopSettings } from '@/types/optical';
import { mockCustomers, mockPrescriptions, mockInvoices } from '@/lib/mock-data';

interface OpticalContextType {
  customers: Customer[];
  prescriptions: Prescription[];
  invoices: Invoice[];
  settings: ShopSettings;
  selectedCustomer: Customer | null;
  selectedPrescription: Prescription | null;
  setSelectedCustomer: (customer: Customer | null) => void;
  setSelectedPrescription: (prescription: Prescription | null) => void;
  addCustomer: (customer: Customer) => void;
  addPrescription: (prescription: Prescription) => void;
  addInvoice: (invoice: Invoice) => void;
  updateSettings: (settings: ShopSettings) => void;
  getCustomerPrescriptions: (customerId: string) => Prescription[];
  getCustomerInvoices: (customerId: string) => Invoice[];
}

const OpticalContext = createContext<OpticalContextType | undefined>(undefined);

const defaultSettings: ShopSettings = {
  name: 'OptiVision Optical Store',
  address: '123 Main Street, City Center',
  phone: '+91 98765 43210',
  email: 'contact@optivision.com',
  gstNo: 'GSTIN123456789',
  taxRate: 18,
  currency: 'INR',
};

export function OpticalProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(mockPrescriptions);
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
  const [settings, setSettings] = useState<ShopSettings>(defaultSettings);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);

  const addCustomer = (customer: Customer) => {
    setCustomers((prev) => [...prev, customer]);
  };

  const addPrescription = (prescription: Prescription) => {
    setPrescriptions((prev) => [...prev, prescription]);
  };

  const addInvoice = (invoice: Invoice) => {
    setInvoices((prev) => [...prev, invoice]);
  };

  const updateSettings = (newSettings: ShopSettings) => {
    setSettings(newSettings);
  };

  const getCustomerPrescriptions = (customerId: string) => {
    return prescriptions.filter((p) => p.customerId === customerId);
  };

  const getCustomerInvoices = (customerId: string) => {
    return invoices.filter((i) => i.customerId === customerId);
  };

  return (
    <OpticalContext.Provider
      value={{
        customers,
        prescriptions,
        invoices,
        settings,
        selectedCustomer,
        selectedPrescription,
        setSelectedCustomer,
        setSelectedPrescription,
        addCustomer,
        addPrescription,
        addInvoice,
        updateSettings,
        getCustomerPrescriptions,
        getCustomerInvoices,
      }}
    >
      {children}
    </OpticalContext.Provider>
  );
}

export function useOptical() {
  const context = useContext(OpticalContext);
  if (context === undefined) {
    throw new Error('useOptical must be used within an OpticalProvider');
  }
  return context;
}
