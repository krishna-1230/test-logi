// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'user' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Shipment Types
export interface Shipment {
  id: string;
  tracking_number: string;
  shipment_number: string;
  user_id: string;
  status: ShipmentStatus;
  approval_status: ApprovalStatus;
  payment_status: PaymentStatus;
  
  // Cargo Details
  cargo_type: string;
  cargo_description: string;
  cargo_weight: number;
  cargo_volume: number;
  cargo_value: number;
  cargo_quantity: number;
  packaging_type: string;
  
  // Origin
  origin_country: string;
  origin_city: string;
  origin_port: string;
  
  // Destination
  destination_country: string;
  destination_city: string;
  destination_port: string;
  
  // Shipping Details
  shipping_mode: ShippingMode;
  service_type: ServiceType;
  incoterms: string;
  container_type?: string;
  
  // Shipper Info
  shipper_name: string;
  shipper_email: string;
  shipper_phone: string;
  
  // Consignee Info
  consignee_name: string;
  consignee_email: string;
  consignee_phone: string;
  
  // Additional Services
  insurance_required: boolean;
  insurance_value?: number;
  customs_clearance_required: boolean;
  
  // Cargo measurements
  weight?: number;
  volume?: number;
  number_of_packages?: number;
  
  // Admin
  admin_notes?: string;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

export type ShipmentStatus = 'PENDING' | 'APPROVED' | 'UNPAID' | 'PAID' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED' | 'DECLINED';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'DECLINED';
export type PaymentStatus = 'UNPAID' | 'PAID';
export type ShippingMode = 'SEA' | 'AIR' | 'LAND' | 'RAIL';
export type ServiceType = 'STANDARD' | 'EXPRESS' | 'ECONOMY';

export interface CreateShipmentData {
  cargo_type: string;
  cargo_description: string;
  cargo_weight: number;
  cargo_volume: number;
  cargo_value: number;
  cargo_quantity: number;
  packaging_type: string;
  origin_country: string;
  origin_city: string;
  origin_port: string;
  destination_country: string;
  destination_city: string;
  destination_port: string;
  shipping_mode: ShippingMode;
  service_type: ServiceType;
  incoterms: string;
  container_type?: string;
  shipper_name: string;
  shipper_email: string;
  shipper_phone: string;
  consignee_name: string;
  consignee_email: string;
  consignee_phone: string;
  insurance_required: boolean;
  insurance_value?: number;
  customs_clearance_required: boolean;
}

// Invoice Types
export interface Invoice {
  id: string;
  invoice_number: string;
  shipment_id: string;
  user_id: string;
  status: InvoiceStatus;
  
  // Charges
  freight_charges: number;
  fuel_surcharge: number;
  insurance_charges: number;
  customs_clearance_charges: number;
  handling_charges: number;
  documentation_charges: number;
  storage_charges: number;
  other_charges: number;
  
  // Tax & Discount
  tax_rate: number;
  tax_amount: number;
  discount_amount: number;
  
  // Total
  subtotal: number;
  total_amount: number;
  
  // Payment Info
  paid_date?: string;
  payment_date?: string;
  payment_method?: string;
  payment_reference?: string;
  transaction_id?: string;
  payment_notes?: string;
  
  // Invoice items
  items?: Array<{
    id: number;
    description: string;
    quantity: number;
    unit_price: number;
    amount: number;
  }>;
  
  // Timestamps
  created_at: string;
  updated_at: string;
  
  // Relations
  shipment?: Shipment;
}

export type InvoiceStatus = 'UNPAID' | 'PAID' | 'CANCELLED';

export interface PayInvoiceData {
  payment_method: string;
  payment_reference: string;
  payment_notes?: string;
}

export interface UpdateInvoiceData {
  freight_charges?: number;
  fuel_surcharge?: number;
  insurance_charges?: number;
  customs_clearance_charges?: number;
  handling_charges?: number;
  documentation_charges?: number;
  storage_charges?: number;
  other_charges?: number;
  tax_rate?: number;
  discount_amount?: number;
  subtotal?: number;
  tax_amount?: number;
  total_amount?: number;
}

// Bill of Lading Types
export interface BillOfLading {
  id: string;
  bl_number: string;
  shipment_id: string;
  invoice_id: string;
  user_id: string;
  status: BLStatus;
  
  // Vessel Info
  vessel_name?: string;
  voyage_number?: string;
  carrier_name?: string;
  carrier_scac?: string;
  carrier_scac_code?: string;
  booking_number?: string;
  container_number?: string;
  container_numbers?: string;
  seal_number?: string;
  seal_numbers?: string;
  
  // Ports
  port_of_loading?: string;
  port_of_discharge?: string;
  
  // Dates
  issue_date?: string;
  
  // Timestamps
  created_at: string;
  updated_at: string;
  
  // Relations
  shipment?: Shipment;
  invoice?: Invoice;
}

export type BLStatus = 'DRAFT' | 'ISSUED' | 'RELEASED' | 'SURRENDERED';

export interface UpdateBLData {
  vessel_name?: string;
  voyage_number?: string;
  carrier_name?: string;
  carrier_scac_code?: string;
  booking_number?: string;
  container_numbers?: string;
  seal_numbers?: string;
}

// API Response Types
export interface ShipmentsResponse {
  shipments: Shipment[];
  count: number;
}

export interface InvoicesResponse {
  invoices: Invoice[];
  count: number;
}

export interface BillsOfLadingResponse {
  bills_of_lading: BillOfLading[];
  count: number;
}
