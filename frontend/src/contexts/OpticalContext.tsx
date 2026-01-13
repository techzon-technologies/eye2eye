import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Customer, Prescription, Invoice, ShopSettings, Branch, Product } from '@/types/optical';
import { customerAPI, prescriptionAPI, invoiceAPI, settingsAPI, authAPI, branchAPI, productAPI } from '@/services/api';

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
  branches: Branch[];
  products: Product[];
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
  addInvoice: (invoice: Omit<Invoice, 'id'>) => Promise<void>;
  updateSettings: (settings: ShopSettings) => void;
  clearPrescription: () => void;
  getCustomerPrescriptions: (customerId: string) => Prescription[];
  getCustomerInvoices: (customerId: string) => Invoice[];
  loadCustomers: () => Promise<void>;
  loadPrescriptions: () => Promise<void>;
  loadInvoices: () => Promise<void>;
  loadBranches: () => Promise<void>;
  loadProducts: () => Promise<void>;
  loadSettings: () => Promise<void>;
  searchCustomers: (query: string) => Promise<Customer[]>;
  searchProducts: (query: string, branchId?: string) => Promise<Product[]>;
  addProduct: (product: any) => Promise<void>;
}

const OpticalContext = createContext<OpticalContextType | undefined>(undefined);

export function OpticalProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<ShopSettings>({
    name: '',
    address: '',
    phone: '',
    email: '',
    gstNo: '',
    taxRate: 0,
    currency: 'AED',
  });
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load initial user and data
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await authAPI.getProfile();
          if (response.success && response.user) {
            setUser(response.user);
            await loadData();
          } else {
            localStorage.removeItem('token');
          }
        } catch (err) {
          console.error('Failed to initialize auth:', err);
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const loadData = async () => {
    try {
      // Don't set global loading here if we're just refreshing data
      await Promise.all([
        loadCustomers(),
        loadPrescriptions(),
        loadInvoices(),
        loadBranches(),
        loadProducts(),
        loadSettings()
      ]);
    } catch (err: any) {
      if (err.message === 'Invalid or expired token' || err.message?.includes('401')) {
        logout();
      } else {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      }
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

  const loadBranches = async () => {
    try {
      const response = await branchAPI.getAll();
      if (response.success && response.data) {
        setBranches(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load branches');
      throw err;
    }
  };

  const loadProducts = async () => {
    try {
      const response = await productAPI.getAll();
      if (response.success && response.data) {
        setProducts(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products');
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

  const searchProducts = async (query: string, branchId?: string) => {
    try {
      if (!query.trim() && !branchId) {
        return products;
      }
      const response = await productAPI.getAll({ search: query, branchId, limit: 20 });
      if (response.success && response.data) {
        return response.data;
      }
      return [];
    } catch (err) {
      console.error('Failed to search products:', err);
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

  const addProduct = async (productData: any) => {
    try {
      const response = await productAPI.create(productData);
      if (response.success && response.data) {
        setProducts(prev => [response.data, ...prev]);
        return response.data;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add product');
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

  const addInvoice = async (invoice: Omit<Invoice, 'id'>) => {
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

  const clearPrescription = () => {
    setSelectedPrescription(null);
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
    try {
      setLoading(true);
      const response = await authAPI.login(credentials);
      if (response.success && response.token) {
        localStorage.setItem('token', response.token);
        setUser(response.user);
        await loadData();
      } else {
        throw new Error(response.error || 'Login failed');
      }
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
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
        branches,
        products,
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
        loadBranches,
        loadProducts,
        loadSettings,
        searchCustomers,
        searchProducts,
        addProduct,
        clearPrescription,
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