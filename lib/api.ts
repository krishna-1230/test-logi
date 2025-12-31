import axios from 'axios';
import Cookies from 'js-cookie';
import rawMockData from './mock-data.json';
import {
  AuthResponse,
  User,
  Shipment,
  CreateShipmentData,
  ShipmentsResponse,
  Invoice,
  PayInvoiceData,
  UpdateInvoiceData,
  InvoicesResponse,
  BillOfLading,
  UpdateBLData,
  BillsOfLadingResponse,
} from './types';

const mockData = rawMockData as {
  shipments: Shipment[];
  invoices: Invoice[];
  billsOfLading: BillOfLading[];
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = Cookies.get('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('auth_token');
      Cookies.remove('user');
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ============ AUTH API ============
export const authApi = {
  signup: async (data: { email: string; password: string; name: string; phone: string }): Promise<AuthResponse> => {
    // Mock signup
    const user: User = {
      id: '1',
      email: data.email,
      name: data.name,
      phone: data.phone,
      role: 'user',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return { token: 'fake-jwt-token', user };
  },

  login: async (data: { email: string; password: string }): Promise<AuthResponse> => {
    // Mock login
    const user: User = {
      id: '1',
      email: data.email,
      name: 'admin@gmail.com',
      phone: '1231231231',
      role: 'user',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return { token: 'fake-jwt-token', user };
  },

  adminLogin: async (data: { email: string; password: string }): Promise<AuthResponse> => {
    // Mock admin login
    const user: User = {
      id: '1',
      email: data.email,
      name: 'admin@gmail.com',
      phone: '1231231231',
      role: 'admin',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return { token: 'fake-jwt-token-admin', user };
  },

  getCurrentUser: async (): Promise<User> => {
    // Mock get current user
    const user: User = {
      id: '1',
      email: 'admin@gmail.com',
      name: 'admin@gmail.com',
      phone: '1231231231',
      role: 'user',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return user;
  },
};

// ============ SHIPMENT API (User) ============
export const shipmentApi = {
  create: async (data: CreateShipmentData): Promise<{ message: string; shipment: Shipment }> => {
    // Mock create - return a new shipment
    const newShipment: Shipment = {
      id: (mockData.shipments.length + 1).toString(),
      tracking_number: `TRK${mockData.shipments.length + 1}`,
      shipment_number: `SHP${mockData.shipments.length + 1}`,
      user_id: '1',
      status: 'PENDING',
      approval_status: 'PENDING',
      payment_status: 'UNPAID',
      ...data,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return { message: 'Shipment created successfully', shipment: newShipment };
  },

  list: async (status?: string): Promise<ShipmentsResponse> => {
    let shipments = mockData.shipments;
    if (status) {
      shipments = shipments.filter(s => s.status === status);
    }
    return { shipments, count: shipments.length };
  },

  get: async (id: string): Promise<Shipment> => {
    const shipment = mockData.shipments.find(s => s.id === id);
    if (!shipment) throw new Error('Shipment not found');
    return shipment;
  },

  update: async (id: string, data: Partial<CreateShipmentData>): Promise<Shipment> => {
    const shipment = mockData.shipments.find(s => s.id === id);
    if (!shipment) throw new Error('Shipment not found');
    return { ...shipment, ...data, updated_at: new Date().toISOString() };
  },

  cancel: async (id: string): Promise<{ message: string }> => {
    return { message: 'Shipment cancelled successfully' };
  },
};

// ============ ADMIN SHIPMENT API ============
export const adminShipmentApi = {
  list: async (filters?: { status?: string; approval_status?: string; payment_status?: string; user_id?: string }): Promise<ShipmentsResponse> => {
    let shipments = mockData.shipments;
    if (filters?.status) shipments = shipments.filter(s => s.status === filters.status);
    if (filters?.approval_status) shipments = shipments.filter(s => s.approval_status === filters.approval_status);
    if (filters?.payment_status) shipments = shipments.filter(s => s.payment_status === filters.payment_status);
    if (filters?.user_id) shipments = shipments.filter(s => s.user_id === filters.user_id);
    return { shipments, count: shipments.length };
  },

  get: async (id: string): Promise<Shipment> => {
    const shipment = mockData.shipments.find(s => s.id === id);
    if (!shipment) throw new Error('Shipment not found');
    return shipment;
  },

  approve: async (id: string, admin_notes?: string): Promise<{ message: string; shipment: Shipment; invoice: Invoice }> => {
    const shipment = mockData.shipments.find(s => s.id === id);
    if (!shipment) throw new Error('Shipment not found');
    const updatedShipment = { ...shipment, approval_status: 'APPROVED' as const, status: 'UNPAID' as const, admin_notes, updated_at: new Date().toISOString() };
    // Create a mock invoice
    const invoice: Invoice = {
      id: (mockData.invoices.length + 1).toString(),
      invoice_number: `INV${mockData.invoices.length + 1}`,
      shipment_id: id,
      user_id: shipment.user_id,
      status: 'UNPAID',
      freight_charges: 5000,
      fuel_surcharge: 500,
      insurance_charges: 250,
      customs_clearance_charges: 300,
      handling_charges: 200,
      documentation_charges: 100,
      storage_charges: 0,
      other_charges: 50,
      tax_rate: 10,
      tax_amount: 580,
      discount_amount: 0,
      subtotal: 5800,
      total_amount: 6380,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return { message: 'Shipment approved successfully', shipment: updatedShipment, invoice };
  },

  decline: async (id: string, admin_notes: string): Promise<{ message: string; shipment: Shipment }> => {
    const shipment = mockData.shipments.find(s => s.id === id);
    if (!shipment) throw new Error('Shipment not found');
    const updatedShipment = { ...shipment, approval_status: 'DECLINED' as const, status: 'DECLINED' as const, admin_notes, updated_at: new Date().toISOString() };
    return { message: 'Shipment declined', shipment: updatedShipment };
  },
};

// ============ INVOICE API (User) ============
export const invoiceApi = {
  list: async (): Promise<InvoicesResponse> => {
    return { invoices: mockData.invoices as Invoice[], count: mockData.invoices.length };
  },

  get: async (id: string): Promise<Invoice> => {
    const invoice = (mockData.invoices as Invoice[]).find(i => i.id === id);
    if (!invoice) throw new Error('Invoice not found');
    return invoice;
  },

  downloadPdf: async (id: string): Promise<Blob> => {
    // Mock PDF download - return empty blob
    return new Blob(['Mock PDF'], { type: 'application/pdf' });
  },

  pay: async (id: string, data: PayInvoiceData): Promise<{ message: string; invoice: Invoice; bill_of_lading: BillOfLading }> => {
    const invoice = (mockData.invoices as Invoice[]).find(i => i.id === id);
    if (!invoice) throw new Error('Invoice not found');
    const updatedInvoice = { ...invoice, status: 'PAID' as const, ...data, paid_date: new Date().toISOString() };
    const billOfLading = (mockData.billsOfLading as BillOfLading[]).find(bl => bl.invoice_id === id);
    return { message: 'Payment processed successfully', invoice: updatedInvoice, bill_of_lading: billOfLading! };
  },
};

// ============ ADMIN INVOICE API ============
export const adminInvoiceApi = {
  list: async (filters?: { status?: string; user_id?: string }): Promise<InvoicesResponse> => {
    let invoices = mockData.invoices as Invoice[];
    if (filters?.status) invoices = invoices.filter(i => i.status === filters.status);
    if (filters?.user_id) invoices = invoices.filter(i => i.user_id === filters.user_id);
    return { invoices, count: invoices.length };
  },

  update: async (id: string, data: UpdateInvoiceData): Promise<Invoice> => {
    const invoice = (mockData.invoices as Invoice[]).find(i => i.id === id);
    if (!invoice) throw new Error('Invoice not found');
    return { ...invoice, ...data, updated_at: new Date().toISOString() };
  },
};

// ============ BILL OF LADING API (User) ============
export const billOfLadingApi = {
  list: async (): Promise<BillsOfLadingResponse> => {
    return { bills_of_lading: mockData.billsOfLading as BillOfLading[], count: mockData.billsOfLading.length };
  },

  get: async (id: string): Promise<BillOfLading> => {
    const bl = (mockData.billsOfLading as BillOfLading[]).find(b => b.id === id);
    if (!bl) throw new Error('Bill of Lading not found');
    return bl;
  },

  downloadPdf: async (id: string): Promise<Blob> => {
    // Mock PDF download - return empty blob
    return new Blob(['Mock BL PDF'], { type: 'application/pdf' });
  },
};

// ============ ADMIN BILL OF LADING API ============
export const adminBillOfLadingApi = {
  list: async (filters?: { status?: string }): Promise<BillsOfLadingResponse> => {
    let billsOfLading = mockData.billsOfLading as BillOfLading[];
    if (filters?.status) billsOfLading = billsOfLading.filter(bl => bl.status === filters.status);
    return { bills_of_lading: billsOfLading, count: billsOfLading.length };
  },

  update: async (id: string, data: UpdateBLData): Promise<BillOfLading> => {
    const bl = (mockData.billsOfLading as BillOfLading[]).find(b => b.id === id);
    if (!bl) throw new Error('Bill of Lading not found');
    return { ...bl, ...data, updated_at: new Date().toISOString() };
  },
};

// ============ HEALTH CHECK ============
export const healthCheck = async (): Promise<{ status: string; message: string }> => {
  return { status: 'ok', message: 'Mock health check' };
};

export default api;
