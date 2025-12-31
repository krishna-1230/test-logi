'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  FileText,
  DollarSign,
  CreditCard,
  Save,
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Badge, Button, PageLoader, Input, Toast, Modal } from '@/components/ui';
import { adminInvoiceApi } from '@/lib/api';
import { Invoice, UpdateInvoiceData } from '@/lib/types';

export default function AdminInvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Form state for editable charges - matches API UpdateInvoiceData
  const [formData, setFormData] = useState({
    freight_charges: 0,
    fuel_surcharge: 0,
    insurance_charges: 0,
    customs_clearance_charges: 0,
    handling_charges: 0,
    documentation_charges: 0,
    storage_charges: 0,
    other_charges: 0,
    tax_rate: 0.1,
    discount_amount: 0,
  });

  useEffect(() => {
    loadInvoice();
  }, [id]);

  const loadInvoice = async () => {
    try {
      // Fetch all invoices and find the one we need (no getById endpoint exists)
      const response = await adminInvoiceApi.list();
      const foundInvoice = response.invoices?.find((inv) => String(inv.id) === String(id));
      
      if (!foundInvoice) {
        setToast({ message: 'Invoice not found', type: 'error' });
        setLoading(false);
        return;
      }
      
      setInvoice(foundInvoice);

      // Initialize form data from invoice
      setFormData({
        freight_charges: foundInvoice.freight_charges || 0,
        fuel_surcharge: foundInvoice.fuel_surcharge || 0,
        insurance_charges: foundInvoice.insurance_charges || 0,
        customs_clearance_charges: foundInvoice.customs_clearance_charges || 0,
        handling_charges: foundInvoice.handling_charges || 0,
        documentation_charges: foundInvoice.documentation_charges || 0,
        storage_charges: foundInvoice.storage_charges || 0,
        other_charges: foundInvoice.other_charges || 0,
        tax_rate: foundInvoice.tax_rate || 0.1,
        discount_amount: foundInvoice.discount_amount || 0,
      });
    } catch (error) {
      console.error('Failed to load invoice:', error);
      setToast({ message: 'Failed to load invoice', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    const numValue = parseFloat(value) || 0;
    setFormData((prev) => ({ ...prev, [field]: numValue }));
  };

  const calculateSubtotal = () => {
    return (
      formData.freight_charges +
      formData.fuel_surcharge +
      formData.insurance_charges +
      formData.customs_clearance_charges +
      formData.handling_charges +
      formData.documentation_charges +
      formData.storage_charges +
      formData.other_charges -
      formData.discount_amount
    );
  };

  const calculateTax = () => {
    return calculateSubtotal() * formData.tax_rate;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const handleSave = async () => {
    setShowConfirmModal(true);
  };

  const confirmSave = async () => {
    setSaving(true);
    setShowConfirmModal(false);

    try {
      const updateData: UpdateInvoiceData = {
        freight_charges: formData.freight_charges,
        fuel_surcharge: formData.fuel_surcharge,
        insurance_charges: formData.insurance_charges,
        customs_clearance_charges: formData.customs_clearance_charges,
        handling_charges: formData.handling_charges,
        documentation_charges: formData.documentation_charges,
        storage_charges: formData.storage_charges,
        other_charges: formData.other_charges,
        tax_rate: formData.tax_rate,
        discount_amount: formData.discount_amount,
      };

      await adminInvoiceApi.update(id, updateData);

      setToast({ message: 'Invoice updated successfully', type: 'success' });
      loadInvoice();
    } catch (error) {
      console.error('Failed to update invoice:', error);
      setToast({ message: 'Failed to update invoice', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Invoice not found</h2>
          <p className="text-[var(--secondary)] mb-4">
            The invoice you're looking for doesn't exist.
          </p>
          <Button onClick={() => router.push('/admin/invoices')}>
            Back to Invoices
          </Button>
        </Card>
      </div>
    );
  }

  const isEditable = invoice.status === 'UNPAID';

  // Charge items for display
  const chargeItems = [
    { label: 'Freight Charges', key: 'freight_charges' as const, value: formData.freight_charges },
    { label: 'Fuel Surcharge', key: 'fuel_surcharge' as const, value: formData.fuel_surcharge },
    { label: 'Insurance Charges', key: 'insurance_charges' as const, value: formData.insurance_charges },
    { label: 'Customs Clearance', key: 'customs_clearance_charges' as const, value: formData.customs_clearance_charges },
    { label: 'Handling Charges', key: 'handling_charges' as const, value: formData.handling_charges },
    { label: 'Documentation Charges', key: 'documentation_charges' as const, value: formData.documentation_charges },
    { label: 'Storage Charges', key: 'storage_charges' as const, value: formData.storage_charges },
    { label: 'Other Charges', key: 'other_charges' as const, value: formData.other_charges },
  ];

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header
        title={`Invoice ${invoice.invoice_number}`}
        subtitle={isEditable ? 'Edit invoice charges' : 'View invoice details'}
      />

      <div className="p-6 max-w-5xl">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => router.push('/admin/invoices')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Invoices
        </Button>

        {/* Invoice Header */}
        <Card className="p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <FileText className="w-6 h-6 text-[var(--primary)]" />
                <h2 className="text-xl font-bold text-[var(--foreground)]">
                  {invoice.invoice_number}
                </h2>
                <Badge status={invoice.status} />
              </div>
              <p className="text-sm text-[var(--secondary)]">
                Shipment: {invoice.shipment?.tracking_number || 'N/A'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-[var(--secondary)]">Created</p>
              <p className="font-medium">
                {new Date(invoice.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </Card>

        {/* Invoice Charges */}
        <Card className="p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-[var(--primary)]" />
            Invoice Charges
          </h3>

          <div className="space-y-4">
            {/* Charge Items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {chargeItems.map((item) => (
                <div key={item.key} className="flex items-center justify-between p-3 bg-[var(--accent)] rounded-lg">
                  <label className="text-sm font-medium text-[var(--secondary)]">
                    {item.label}
                  </label>
                  {isEditable ? (
                    <div className="flex items-center gap-1">
                      <span className="text-[var(--secondary)]">$</span>
                      <Input
                        type="number"
                        value={item.value}
                        onChange={(e) => handleInputChange(item.key, e.target.value)}
                        className="w-28 text-right"
                        min={0}
                        step={0.01}
                      />
                    </div>
                  ) : (
                    <span className="font-medium">${item.value.toLocaleString()}</span>
                  )}
                </div>
              ))}
            </div>

            {/* Discount */}
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
              <label className="text-sm font-medium text-red-700">
                Discount
              </label>
              {isEditable ? (
                <div className="flex items-center gap-1">
                  <span className="text-red-500">-$</span>
                  <Input
                    type="number"
                    value={formData.discount_amount}
                    onChange={(e) => handleInputChange('discount_amount', e.target.value)}
                    className="w-28 text-right"
                    min={0}
                    step={0.01}
                  />
                </div>
              ) : (
                <span className="font-medium text-red-600">
                  -${formData.discount_amount.toLocaleString()}
                </span>
              )}
            </div>

            {/* Totals Section */}
            <div className="mt-6 pt-4 border-t border-[var(--border)]">
              <div className="flex justify-end">
                <div className="w-80 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--secondary)]">Subtotal</span>
                    <span className="font-medium">
                      ${calculateSubtotal().toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-[var(--secondary)]">Tax Rate</span>
                    {isEditable ? (
                      <div className="flex items-center gap-1">
                        <Input
                          type="number"
                          value={(formData.tax_rate * 100).toFixed(1)}
                          onChange={(e) =>
                            handleInputChange('tax_rate', String(Number(e.target.value) / 100))
                          }
                          className="w-20 text-right"
                          min={0}
                          max={100}
                          step={0.1}
                        />
                        <span>%</span>
                      </div>
                    ) : (
                      <span className="font-medium">
                        {(formData.tax_rate * 100).toFixed(1)}%
                      </span>
                    )}
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--secondary)]">Tax Amount</span>
                    <span className="font-medium">
                      ${calculateTax().toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex justify-between pt-3 border-t border-[var(--border)]">
                    <span className="text-lg font-semibold">Total</span>
                    <span className="text-2xl font-bold text-[var(--primary)]">
                      ${calculateTotal().toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Payment Info */}
        {invoice.status === 'PAID' && (invoice.payment_date || invoice.paid_date) && (
          <Card className="p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-green-500" />
              Payment Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-[var(--secondary)]">Payment Date</p>
                <p className="font-medium">
                  {new Date(invoice.payment_date || invoice.paid_date || '').toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-[var(--secondary)]">Payment Method</p>
                <p className="font-medium">{invoice.payment_method || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-[var(--secondary)]">Transaction ID</p>
                <p className="font-medium font-mono text-sm">
                  {invoice.transaction_id || invoice.payment_reference || 'N/A'}
                </p>
              </div>
              {invoice.payment_notes && (
                <div className="sm:col-span-3">
                  <p className="text-sm text-[var(--secondary)]">Payment Notes</p>
                  <p className="font-medium">{invoice.payment_notes}</p>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Save Button */}
        {isEditable && (
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving}>
              <Save className="w-4 h-4 mr-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        )}
      </div>

      {/* Confirm Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Confirm Changes"
      >
        <div className="space-y-4">
          <p className="text-[var(--secondary)]">
            Are you sure you want to update this invoice? The new total will be:
          </p>
          <div className="bg-[var(--accent)] p-4 rounded-lg text-center">
            <span className="text-2xl font-bold text-[var(--primary)]">
              ${calculateTotal().toLocaleString()}
            </span>
          </div>
          <div className="text-sm text-[var(--secondary)] space-y-1">
            <p>Subtotal: ${calculateSubtotal().toLocaleString()}</p>
            <p>Tax ({(formData.tax_rate * 100).toFixed(1)}%): ${calculateTax().toLocaleString()}</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowConfirmModal(false)}
            >
              Cancel
            </Button>
            <Button className="flex-1" onClick={confirmSave}>
              Confirm Update
            </Button>
          </div>
        </div>
      </Modal>

      {/* Toast */}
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
