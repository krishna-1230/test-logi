'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Package, MapPin, Truck, User, Shield } from 'lucide-react';
import Link from 'next/link';
import { Header } from '@/components/layout';
import { Card, Button, Input, Select, Toast } from '@/components/ui';
import { shipmentApi } from '@/lib/api';
import { CreateShipmentData, ShippingMode, ServiceType } from '@/lib/types';

const shippingModes = [
  { value: 'SEA', label: 'Sea Freight' },
  { value: 'AIR', label: 'Air Freight' },
  { value: 'LAND', label: 'Land Transport' },
  { value: 'RAIL', label: 'Rail Freight' },
];

const serviceTypes = [
  { value: 'STANDARD', label: 'Standard' },
  { value: 'EXPRESS', label: 'Express' },
  { value: 'ECONOMY', label: 'Economy' },
];

const containerTypes = [
  { value: '', label: 'Select Container Type' },
  { value: '20FT', label: '20ft Standard' },
  { value: '40FT', label: '40ft Standard' },
  { value: '40FT_HC', label: '40ft High Cube' },
  { value: 'REEFER', label: 'Refrigerated' },
];

const packagingTypes = [
  { value: 'Pallets', label: 'Pallets' },
  { value: 'Boxes', label: 'Boxes' },
  { value: 'Containers', label: 'Containers' },
  { value: 'Drums', label: 'Drums' },
  { value: 'Crates', label: 'Crates' },
  { value: 'Bulk', label: 'Bulk' },
];

const incoterms = [
  { value: 'FOB', label: 'FOB - Free On Board' },
  { value: 'CIF', label: 'CIF - Cost, Insurance & Freight' },
  { value: 'EXW', label: 'EXW - Ex Works' },
  { value: 'DDP', label: 'DDP - Delivered Duty Paid' },
  { value: 'DAP', label: 'DAP - Delivered at Place' },
];

export default function NewShipmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<CreateShipmentData>({
    // Cargo Details
    cargo_type: '',
    cargo_description: '',
    cargo_weight: 0,
    cargo_volume: 0,
    cargo_value: 0,
    cargo_quantity: 0,
    packaging_type: 'Pallets',
    // Origin
    origin_country: '',
    origin_city: '',
    origin_port: '',
    // Destination
    destination_country: '',
    destination_city: '',
    destination_port: '',
    // Shipping Details
    shipping_mode: 'SEA',
    service_type: 'STANDARD',
    incoterms: 'FOB',
    container_type: '20FT',
    // Shipper Info
    shipper_name: '',
    shipper_email: '',
    shipper_phone: '',
    // Consignee Info
    consignee_name: '',
    consignee_email: '',
    consignee_phone: '',
    // Additional Services
    insurance_required: false,
    insurance_value: 0,
    customs_clearance_required: true,
  });

  const updateField = (field: keyof CreateShipmentData, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await shipmentApi.create(formData);
      setToast({ message: 'Shipment created successfully!', type: 'success' });
      setTimeout(() => {
        router.push(`/dashboard/shipments/${response.shipment.id}`);
      }, 1500);
    } catch (error: any) {
      setToast({
        message: error.response?.data?.error || 'Failed to create shipment',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-[var(--primary)]" />
              </div>
              <div>
                <h3 className="font-semibold text-[var(--foreground)]">Cargo Details</h3>
                <p className="text-sm text-[var(--secondary)]">Enter information about your cargo</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Cargo Type"
                placeholder="e.g., Electronics, Textiles"
                value={formData.cargo_type}
                onChange={(e) => updateField('cargo_type', e.target.value)}
                required
              />
              <Select
                label="Packaging Type"
                value={formData.packaging_type}
                onChange={(e) => updateField('packaging_type', e.target.value)}
                options={packagingTypes}
              />
            </div>

            <Input
              label="Cargo Description"
              placeholder="Detailed description of cargo contents"
              value={formData.cargo_description}
              onChange={(e) => updateField('cargo_description', e.target.value)}
              required
            />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Input
                label="Weight (kg)"
                type="number"
                value={formData.cargo_weight || ''}
                onChange={(e) => updateField('cargo_weight', parseFloat(e.target.value) || 0)}
                required
              />
              <Input
                label="Volume (m³)"
                type="number"
                step="0.01"
                value={formData.cargo_volume || ''}
                onChange={(e) => updateField('cargo_volume', parseFloat(e.target.value) || 0)}
                required
              />
              <Input
                label="Value (USD)"
                type="number"
                value={formData.cargo_value || ''}
                onChange={(e) => updateField('cargo_value', parseFloat(e.target.value) || 0)}
                required
              />
              <Input
                label="Quantity"
                type="number"
                value={formData.cargo_quantity || ''}
                onChange={(e) => updateField('cargo_quantity', parseInt(e.target.value) || 0)}
                required
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-[var(--primary)]" />
              </div>
              <div>
                <h3 className="font-semibold text-[var(--foreground)]">Origin & Destination</h3>
                <p className="text-sm text-[var(--secondary)]">Where is your shipment going?</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Origin */}
              <div className="space-y-4">
                <h4 className="font-medium text-[var(--foreground)] border-b pb-2">Origin</h4>
                <Input
                  label="Country"
                  placeholder="e.g., China"
                  value={formData.origin_country}
                  onChange={(e) => updateField('origin_country', e.target.value)}
                  required
                />
                <Input
                  label="City"
                  placeholder="e.g., Shanghai"
                  value={formData.origin_city}
                  onChange={(e) => updateField('origin_city', e.target.value)}
                  required
                />
                <Input
                  label="Port Code"
                  placeholder="e.g., CNSHA"
                  value={formData.origin_port}
                  onChange={(e) => updateField('origin_port', e.target.value)}
                  required
                />
              </div>

              {/* Destination */}
              <div className="space-y-4">
                <h4 className="font-medium text-[var(--foreground)] border-b pb-2">Destination</h4>
                <Input
                  label="Country"
                  placeholder="e.g., USA"
                  value={formData.destination_country}
                  onChange={(e) => updateField('destination_country', e.target.value)}
                  required
                />
                <Input
                  label="City"
                  placeholder="e.g., Los Angeles"
                  value={formData.destination_city}
                  onChange={(e) => updateField('destination_city', e.target.value)}
                  required
                />
                <Input
                  label="Port Code"
                  placeholder="e.g., USLAX"
                  value={formData.destination_port}
                  onChange={(e) => updateField('destination_port', e.target.value)}
                  required
                />
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
                <Truck className="w-5 h-5 text-[var(--primary)]" />
              </div>
              <div>
                <h3 className="font-semibold text-[var(--foreground)]">Shipping Options</h3>
                <p className="text-sm text-[var(--secondary)]">Choose your shipping preferences</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Shipping Mode"
                value={formData.shipping_mode}
                onChange={(e) => updateField('shipping_mode', e.target.value as ShippingMode)}
                options={shippingModes}
              />
              <Select
                label="Service Type"
                value={formData.service_type}
                onChange={(e) => updateField('service_type', e.target.value as ServiceType)}
                options={serviceTypes}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Incoterms"
                value={formData.incoterms}
                onChange={(e) => updateField('incoterms', e.target.value)}
                options={incoterms}
              />
              {formData.shipping_mode === 'SEA' && (
                <Select
                  label="Container Type"
                  value={formData.container_type || ''}
                  onChange={(e) => updateField('container_type', e.target.value)}
                  options={containerTypes}
                />
              )}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-[var(--primary)]" />
              </div>
              <div>
                <h3 className="font-semibold text-[var(--foreground)]">Contact Information</h3>
                <p className="text-sm text-[var(--secondary)]">Shipper and consignee details</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Shipper */}
              <div className="space-y-4">
                <h4 className="font-medium text-[var(--foreground)] border-b pb-2">Shipper</h4>
                <Input
                  label="Name"
                  placeholder="Company or person name"
                  value={formData.shipper_name}
                  onChange={(e) => updateField('shipper_name', e.target.value)}
                  required
                />
                <Input
                  label="Email"
                  type="email"
                  placeholder="email@example.com"
                  value={formData.shipper_email}
                  onChange={(e) => updateField('shipper_email', e.target.value)}
                  required
                />
                <Input
                  label="Phone"
                  placeholder="+1-234-567-8900"
                  value={formData.shipper_phone}
                  onChange={(e) => updateField('shipper_phone', e.target.value)}
                  required
                />
              </div>

              {/* Consignee */}
              <div className="space-y-4">
                <h4 className="font-medium text-[var(--foreground)] border-b pb-2">Consignee</h4>
                <Input
                  label="Name"
                  placeholder="Company or person name"
                  value={formData.consignee_name}
                  onChange={(e) => updateField('consignee_name', e.target.value)}
                  required
                />
                <Input
                  label="Email"
                  type="email"
                  placeholder="email@example.com"
                  value={formData.consignee_email}
                  onChange={(e) => updateField('consignee_email', e.target.value)}
                  required
                />
                <Input
                  label="Phone"
                  placeholder="+1-234-567-8900"
                  value={formData.consignee_phone}
                  onChange={(e) => updateField('consignee_phone', e.target.value)}
                  required
                />
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-[var(--primary)]" />
              </div>
              <div>
                <h3 className="font-semibold text-[var(--foreground)]">Additional Services</h3>
                <p className="text-sm text-[var(--secondary)]">Insurance and customs clearance</p>
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-3 p-4 bg-[var(--background)] rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.insurance_required}
                  onChange={(e) => updateField('insurance_required', e.target.checked)}
                  className="w-5 h-5 rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--primary)]"
                />
                <div>
                  <p className="font-medium text-[var(--foreground)]">Cargo Insurance</p>
                  <p className="text-sm text-[var(--secondary)]">Protect your shipment against loss or damage</p>
                </div>
              </label>

              {formData.insurance_required && (
                <div className="ml-8">
                  <Input
                    label="Insurance Value (USD)"
                    type="number"
                    value={formData.insurance_value || ''}
                    onChange={(e) => updateField('insurance_value', parseFloat(e.target.value) || 0)}
                  />
                </div>
              )}

              <label className="flex items-center gap-3 p-4 bg-[var(--background)] rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.customs_clearance_required}
                  onChange={(e) => updateField('customs_clearance_required', e.target.checked)}
                  className="w-5 h-5 rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--primary)]"
                />
                <div>
                  <p className="font-medium text-[var(--foreground)]">Customs Clearance</p>
                  <p className="text-sm text-[var(--secondary)]">We&apos;ll handle all customs documentation and clearance</p>
                </div>
              </label>
            </div>

            {/* Summary */}
            <div className="mt-8 p-6 bg-[var(--background)] rounded-lg">
              <h4 className="font-medium text-[var(--foreground)] mb-4">Shipment Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-[var(--secondary)]">Cargo</p>
                  <p className="font-medium">{formData.cargo_type || '-'}</p>
                </div>
                <div>
                  <p className="text-[var(--secondary)]">Weight</p>
                  <p className="font-medium">{formData.cargo_weight} kg</p>
                </div>
                <div>
                  <p className="text-[var(--secondary)]">Route</p>
                  <p className="font-medium">{formData.origin_city || '-'} → {formData.destination_city || '-'}</p>
                </div>
                <div>
                  <p className="text-[var(--secondary)]">Mode</p>
                  <p className="font-medium">{formData.shipping_mode} - {formData.service_type}</p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header title="New Shipment" subtitle="Create a new shipment request" />

      <div className="p-6">
        <Link href="/dashboard/shipments" className="inline-flex items-center gap-2 text-[var(--secondary)] hover:text-[var(--foreground)] mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Shipments
        </Link>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className="flex items-center">
              <button
                onClick={() => setStep(s)}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-medium transition-colors ${
                  s === step
                    ? 'bg-[var(--primary)] text-white'
                    : s < step
                    ? 'bg-[var(--success)] text-white'
                    : 'bg-[var(--border)] text-[var(--secondary)]'
                }`}
              >
                {s}
              </button>
              {s < 5 && (
                <div className={`w-12 h-1 ${s < step ? 'bg-[var(--success)]' : 'bg-[var(--border)]'}`} />
              )}
            </div>
          ))}
        </div>

        <Card className="max-w-4xl mx-auto p-6">
          {renderStep()}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-[var(--border)]">
            <Button
              variant="secondary"
              onClick={() => setStep(step - 1)}
              disabled={step === 1}
            >
              Previous
            </Button>
            {step < 5 ? (
              <Button onClick={() => setStep(step + 1)}>Next</Button>
            ) : (
              <Button onClick={handleSubmit} loading={loading}>
                Create Shipment
              </Button>
            )}
          </div>
        </Card>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
