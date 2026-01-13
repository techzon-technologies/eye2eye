import { Service, ServiceStatus } from '@/types/optical';
// API service configuration
const API_BASE_URL = (import.meta.env.VITE_API_URL || '') + '/api';

// Define API endpoints
const API_ENDPOINTS = {
  CUSTOMERS: `${API_BASE_URL}/customers`,
  PRESCRIPTIONS: `${API_BASE_URL}/prescriptions`,
  INVOICES: `${API_BASE_URL}/invoices`,
  PRODUCTS: `${API_BASE_URL}/products`,
  AUTH: `${API_BASE_URL}/auth`,
  SETTINGS: `${API_BASE_URL}/settings`,
  BRANCHES: `${API_BASE_URL}/branches`,
  SERVICES: `${API_BASE_URL}/services`
};

// Generic API request function
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  if (endpoint.includes('undefined')) {
    console.warn('Potential undefined API endpoint detected:', endpoint, new Error().stack);
  }

  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json'
    }
  };

  // Add token if it exists
  const token = localStorage.getItem('token');
  if (token) {
    defaultOptions.headers = {
      ...defaultOptions.headers,
      'Authorization': `Bearer ${token}`
    };
  }

  const response = await fetch(endpoint, {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

// Customer API functions
export const customerAPI = {
  getAll: (params?: { page?: number; limit?: number; search?: string }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return apiRequest(API_ENDPOINTS.CUSTOMERS + queryString);
  },
  getById: (id: string) => apiRequest(`${API_ENDPOINTS.CUSTOMERS}/${id}`),
  create: (data: any) => apiRequest(API_ENDPOINTS.CUSTOMERS, {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  update: (id: string, data: any) => apiRequest(`${API_ENDPOINTS.CUSTOMERS}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  delete: (id: string) => apiRequest(`${API_ENDPOINTS.CUSTOMERS}/${id}`, {
    method: 'DELETE'
  })
};

// Prescription API functions
export const prescriptionAPI = {
  getAll: () => apiRequest(API_ENDPOINTS.PRESCRIPTIONS),
  getById: (id: string) => apiRequest(`${API_ENDPOINTS.PRESCRIPTIONS}/${id}`),
  getByCustomerId: (customerId: string) => apiRequest(`${API_ENDPOINTS.PRESCRIPTIONS}/customer/${customerId}`),
  create: (data: any) => apiRequest(API_ENDPOINTS.PRESCRIPTIONS, {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  update: (id: string, data: any) => apiRequest(`${API_ENDPOINTS.PRESCRIPTIONS}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  delete: (id: string) => apiRequest(`${API_ENDPOINTS.PRESCRIPTIONS}/${id}`, {
    method: 'DELETE'
  })
};

// Invoice API functions
export const invoiceAPI = {
  getAll: (params?: { page?: number; limit?: number; search?: string; customerId?: string; branchId?: string; status?: string; startDate?: string; endDate?: string }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return apiRequest(API_ENDPOINTS.INVOICES + queryString);
  },
  getById: (id: string) => apiRequest(`${API_ENDPOINTS.INVOICES}/${id}`),
  create: (data: any) => apiRequest(API_ENDPOINTS.INVOICES, {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  update: (id: string, data: any) => apiRequest(`${API_ENDPOINTS.INVOICES}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  updateStatus: (id: string, status: string) => apiRequest(`${API_ENDPOINTS.INVOICES}/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status })
  }),
  delete: (id: string) => apiRequest(`${API_ENDPOINTS.INVOICES}/${id}`, {
    method: 'DELETE'
  }),
  returnItems: (id: string | number, data: { items: { itemId: number; quantity: number; reason?: string }[]; branchId: number }) =>
    apiRequest(`${API_ENDPOINTS.INVOICES}/${id}/return`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Auth API functions
export const authAPI = {
  login: async (credentials: { username: string; password: string }) => {
    // Login doesn't require authentication token
    const response = await fetch(`${API_ENDPOINTS.AUTH}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  },
  register: (userData: any) => apiRequest(`${API_ENDPOINTS.AUTH}/register`, {
    method: 'POST',
    body: JSON.stringify(userData)
  }),
  setupAdmin: (userData: any) => apiRequest(`${API_ENDPOINTS.AUTH}/setup-admin`, {
    method: 'POST',
    body: JSON.stringify(userData)
  }),
  signup: (userData: any) => apiRequest(`${API_ENDPOINTS.AUTH}/signup`, {
    method: 'POST',
    body: JSON.stringify(userData)
  }),
  getProfile: () => apiRequest(`${API_ENDPOINTS.AUTH}/profile`),
  logout: () => {
    // Remove token from localStorage
    localStorage.removeItem('token');
    return Promise.resolve({ success: true });
  }
};

// Settings API functions
export const settingsAPI = {
  get: () => apiRequest(API_ENDPOINTS.SETTINGS),
  update: (data: any) => apiRequest(API_ENDPOINTS.SETTINGS, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
};

// Product API functions
export const productAPI = {
  getAll: (params?: { category?: string; search?: string; branchId?: string; page?: number; limit?: number }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return apiRequest(API_ENDPOINTS.PRODUCTS + queryString);
  },
  getById: (id: string) => apiRequest(`${API_ENDPOINTS.PRODUCTS}/${id}`),
  create: (data: any) => apiRequest(API_ENDPOINTS.PRODUCTS, {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  update: (id: string, data: any) => apiRequest(`${API_ENDPOINTS.PRODUCTS}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  delete: (id: string) => apiRequest(`${API_ENDPOINTS.PRODUCTS}/${id}`, {
    method: 'DELETE'
  }),
  updateStock: (productId: string, branchId: string, quantity: number) => apiRequest(`${API_ENDPOINTS.PRODUCTS}/${productId}/stock`, {
    method: 'PUT',
    body: JSON.stringify({ branchId, quantity })
  }),
  adjustStock: (productId: string, data: { branchId: number; adjustment: number; reason?: string }) => apiRequest(`${API_ENDPOINTS.PRODUCTS}/${productId}/stock/adjust`, {
    method: 'POST',
    body: JSON.stringify(data)
  })
};

// Branch API functions
export const branchAPI = {
  getAll: (params?: { city?: string; isActive?: boolean; search?: string }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return apiRequest(API_ENDPOINTS.BRANCHES + queryString);
  },
  getLocations: () => apiRequest(`${API_ENDPOINTS.BRANCHES}/locations`),
  getById: (id: string) => apiRequest(`${API_ENDPOINTS.BRANCHES}/${id}`),
  create: (data: any) => apiRequest(API_ENDPOINTS.BRANCHES, {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  update: (id: string, data: any) => apiRequest(`${API_ENDPOINTS.BRANCHES}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  delete: (id: string) => apiRequest(`${API_ENDPOINTS.BRANCHES}/${id}`, {
    method: 'DELETE'
  }),
};

export const serviceAPI = {
  getAll: (params?: { page?: number; limit?: number; search?: string; status?: string; customerId?: string }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return apiRequest(API_ENDPOINTS.SERVICES + queryString);
  },
  getById: (id: string) => apiRequest(`${API_ENDPOINTS.SERVICES}/${id}`),
  create: (data: any) => apiRequest(API_ENDPOINTS.SERVICES, {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  update: (id: string, data: any) => apiRequest(`${API_ENDPOINTS.SERVICES}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  updateStatus: (id: string, status: string) => apiRequest(`${API_ENDPOINTS.SERVICES}/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status })
  }),
  getNextNumber: () => apiRequest(`${API_ENDPOINTS.SERVICES}/next-number`),
};
