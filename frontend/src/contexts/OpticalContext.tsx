import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Customer, Prescription, Invoice, ShopSettings } from '@/types/optical';
import { customerAPI, prescriptionAPI, invoiceAPI, settingsAPI, authAPI } from '@/services/api';

interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

interface OpticalContextType {
  user: User | null;
  customers: Customer[];
  prescriptions: Prescription[];
  invoices: Invoice[];
  settings: ShopSettings;
  selectedCustomer: Customer | null;
  selectedPrescription: Prescription | null;
  loading: boolean;
  error: string | null;
  login: (credentials: { username: string; password: string }) => Promise<void>;
  logout: () => void;
  setSelectedCustomer: (customer: Customer | null) => void;
  setSelectedPrescription: (prescription: Prescription | null) => void;
  addCustomer: (customer: Customer) => void;
  addPrescription: (prescription: Prescription) => void;
  addInvoice: (invoice: Invoice) => void;
  updateSettings: (settings: ShopSettings) => void;
  getCustomerPrescriptions: (customerId: string) => Prescription[];
  getCustomerInvoices: (customerId: string) => Invoice[];
  loadCustomers: () => Promise<void>;
  loadPrescriptions: () => Promise<void>;
  loadInvoices: () => Promise<void>;
  loadSettings: () => Promise<void>;
  searchCustomers: (query: string) => Promise<Customer[]>;
}

const OpticalContext = createContext<OpticalContextType | undefined>(undefined);

export function OpticalProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [settings, setSettings] = useState<ShopSettings>({
    name: 'OptiVision Optical Store',
    address: '123 Main Street, City Center',
    phone: '+91 98765 43210',
    email: 'contact@optivision.com',
    gstNo: 'GSTIN123456789',
    taxRate: 18,
    currency: 'INR',
  });
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load initial data without authentication
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadCustomers(),
        loadPrescriptions(),
        loadInvoices(),
        loadSettings()
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadCustomers = async () => {
    try {
      const response = await customerAPI.getAll();
      if (response.success && response.data) {
        setCustomers(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers');
      throw err;
    }
  };

  const loadPrescriptions = async () => {
    try {
      const response = await prescriptionAPI.getAll();
      if (response.success && response.data) {
        setPrescriptions(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load prescriptions');
      throw err;
    }
  };

  const loadInvoices = async () => {
    try {
      const response = await invoiceAPI.getAll();
      if (response.success && response.data) {
        setInvoices(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load invoices');
      throw err;
    }
  };

  const searchCustomers = async (query: string) => {
    try {
      if (!query.trim()) {
        return [];
      }
      const response = await customerAPI.getAll({ search: query, limit: 10 });
      if (response.success && response.data) {
        return response.data;
      }
      return [];
    } catch (err) {
      console.error('Failed to search customers:', err);
      // Don't set global error for search failure to avoid disrupting UI
      return [];
    }
  };

  const loadSettings = async () => {
    try {
      const response = await settingsAPI.get();
      if (response.success && response.data) {
        setSettings(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load settings');
      throw err;
    }
  };

  const addCustomer = async (customer: Customer) => {
    try {
      const response = await customerAPI.create(customer);
      if (response.success && response.data) {
        setCustomers(prev => [...prev, response.data]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add customer');
      throw err;
    }
  };

  const addPrescription = async (prescription: Prescription) => {
    try {
      const response = await prescriptionAPI.create(prescription);
      if (response.success && response.data) {
        setPrescriptions(prev => [...prev, response.data]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add prescription');
      throw err;
    }
  };

  const addInvoice = async (invoice: Invoice) => {
    try {
      const response = await invoiceAPI.create(invoice);
      if (response.success && response.data) {
        setInvoices(prev => [...prev, response.data]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add invoice');
      throw err;
    }
  };

  const updateSettings = async (newSettings: ShopSettings) => {
    try {
      const response = await settingsAPI.update(newSettings);
      if (response.success && response.data) {
        setSettings(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update settings');
      throw err;
    }
  };

  const getCustomerPrescriptions = (customerId: string) => {
    return prescriptions.filter((p) => p.customerId === customerId);
  };

  const getCustomerInvoices = (customerId: string) => {
    return invoices.filter((i) => i.customerId === customerId);
  };

  const login = async (credentials: { username: string; password: string }) => {
    // Authentication is disabled - simulate login with demo user
    const demoUser: User = {
      id: 'demo-user',
      username: credentials.username,
      email: 'demo@example.com',
      fullName: 'Demo User',
      role: 'admin',
      isActive: true,
      createdAt: new Date().toISOString()
    };
    setUser(demoUser);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    // Reset other states if needed
    setCustomers([]);
    setPrescriptions([]);
    setInvoices([]);
  };

  return (
    <OpticalContext.Provider
      value={{
        user,
        customers,
        prescriptions,
        invoices,
        settings,
        selectedCustomer,
        selectedPrescription,
        loading,
        error,
        login,
        logout,
        setSelectedCustomer,
        setSelectedPrescription,
        addCustomer,
        addPrescription,
        addInvoice,
        updateSettings,
        getCustomerPrescriptions,
        getCustomerInvoices,
        loadCustomers,
        loadPrescriptions,
        loadInvoices,
        loadSettings,
        searchCustomers,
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