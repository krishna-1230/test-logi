'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  CreditCard,
  FileText,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Badge, Button, PageLoader, Toast, Modal, Input, Select } from '@/components/ui';
import { invoiceApi } from '@/lib/api';
import { Invoice, PayInvoiceData } from '@/lib/types';

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [showPayModal, setShowPayModal] = useState(false);
  const [paying, setPaying] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [paymentData, setPaymentData] = useState<PayInvoiceData>({
    payment_method: 'Bank Transfer',
    payment_reference: '',
    payment_notes: '',
  });

  useEffect(() => {
    loadInvoice();
  }, [params.id]);

  const loadInvoice = async () => {
    try {
      const data = await invoiceApi.get(params.id as string);
      setInvoice(data);
    } catch (error) {
      console.error('Failed to load invoice:', error);
      setToast({ message: 'Failed to load invoice details', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!invoice) return;
    try {
      const blob = await invoiceApi.downloadPdf(invoice.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invoice_${invoice.invoice_number}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      setToast({ message: 'Failed to download invoice', type: 'error' });
    }
  };

  const handlePayment = async () => {
    if (!paymentData.payment_reference) {
      setToast({ message: 'Please enter a payment reference', type: 'error' });
      return;
    }

    setPaying(true);
    try {
      await invoiceApi.pay(params.id as string, paymentData);
      setToast({ message: 'Payment recorded successfully! Bill of Lading generated.', type: 'success' });
      setShowPayModal(false);
      loadInvoice();
    } catch (error: any) {
      setToast({
        message: error.response?.data?.error || 'Failed to process payment',
        type: 'error',
      });
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-[var(--background)]">
        <Header title="Invoice Not Found" />
        <div className="p-6">
          <Card className="p-12 text-center">
            <AlertCircle className="w-16 h-16 text-[var(--error)] mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              Invoice Not Found
            </h3>
            <p className="text-[var(--secondary)] mb-6">
              The invoice you&apos;re looking for doesn&apos;t exist.
            </p>
            <Link href="/dashboard/invoices">
              <Button>Back to Invoices</Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header title={invoice.invoice_number} subtitle="Invoice Details" />

      <div className="p-6">
        <Link
          href="/dashboard/invoices"
          className="inline-flex items-center gap-2 text-[var(--secondary)] hover:text-[var(--foreground)] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Invoices
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Invoice Header */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[var(--foreground)]">
                    {invoice.invoice_number}
                  </h2>
                  <p className="text-[var(--secondary)]">
                    Created on {new Date(invoice.created_at).toLocaleDateString()}
                  </p>
                </div>
                <Badge status={invoice.status} />
              </div>

              {/* Charges Breakdown */}
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-[var(--border)]">
                  <span className="text-[var(--secondary)]">Freight Charges</span>
                  <span className="font-medium">${invoice.freight_charges.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[var(--border)]">
                  <span className="text-[var(--secondary)]">Fuel Surcharge</span>
                  <span className="font-medium">${invoice.fuel_surcharge.toLocaleString()}</span>
                </div>
                {invoice.insurance_charges > 0 && (
                  <div className="flex justify-between py-2 border-b border-[var(--border)]">
                    <span className="text-[var(--secondary)]">Insurance</span>
                    <span className="font-medium">${invoice.insurance_charges.toLocaleString()}</span>
                  </div>
                )}
                {invoice.customs_clearance_charges > 0 && (
                  <div className="flex justify-between py-2 border-b border-[var(--border)]">
                    <span className="text-[var(--secondary)]">Customs Clearance</span>
                    <span className="font-medium">${invoice.customs_clearance_charges.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between py-2 border-b border-[var(--border)]">
                  <span className="text-[var(--secondary)]">Handling Charges</span>
                  <span className="font-medium">${invoice.handling_charges.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[var(--border)]">
                  <span className="text-[var(--secondary)]">Documentation</span>
                  <span className="font-medium">${invoice.documentation_charges.toLocaleString()}</span>
                </div>
                {invoice.storage_charges > 0 && (
                  <div className="flex justify-between py-2 border-b border-[var(--border)]">
                    <span className="text-[var(--secondary)]">Storage</span>
                    <span className="font-medium">${invoice.storage_charges.toLocaleString()}</span>
                  </div>
                )}
                {invoice.other_charges > 0 && (
                  <div className="flex justify-between py-2 border-b border-[var(--border)]">
                    <span className="text-[var(--secondary)]">Other Charges</span>
                    <span className="font-medium">${invoice.other_charges.toLocaleString()}</span>
                  </div>
                )}

                <div className="flex justify-between py-2 border-b border-[var(--border)]">
                  <span className="text-[var(--secondary)]">Subtotal</span>
                  <span className="font-medium">${invoice.subtotal.toLocaleString()}</span>
                </div>

                {invoice.discount_amount > 0 && (
                  <div className="flex justify-between py-2 border-b border-[var(--border)]">
                    <span className="text-[var(--secondary)]">Discount</span>
                    <span className="font-medium text-[var(--success)]">
                      -${invoice.discount_amount.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="flex justify-between py-2 border-b border-[var(--border)]">
                  <span className="text-[var(--secondary)]">Tax ({invoice.tax_rate}%)</span>
                  <span className="font-medium">${invoice.tax_amount.toLocaleString()}</span>
                </div>

                <div className="flex justify-between py-4 bg-[var(--background)] rounded-lg px-4 mt-4">
                  <span className="font-semibold text-lg">Total Amount</span>
                  <span className="font-bold text-xl text-[var(--primary)]">
                    ${invoice.total_amount.toLocaleString()}
                  </span>
                </div>
              </div>
            </Card>

            {/* Payment Info (if paid) */}
            {invoice.status === 'PAID' && (
              <Card>
                <div className="flex items-center gap-3 mb-4">
                  <CheckCircle className="w-6 h-6 text-[var(--success)]" />
                  <h3 className="font-semibold text-[var(--foreground)]">Payment Information</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-[var(--secondary)]">Payment Method</p>
                    <p className="font-medium">{invoice.payment_method}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[var(--secondary)]">Reference</p>
                    <p className="font-medium">{invoice.payment_reference}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[var(--secondary)]">Paid Date</p>
                    <p className="font-medium">
                      {invoice.paid_date && new Date(invoice.paid_date).toLocaleString()}
                    </p>
                  </div>
                  {invoice.payment_notes && (
                    <div>
                      <p className="text-sm text-[var(--secondary)]">Notes</p>
                      <p className="font-medium">{invoice.payment_notes}</p>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Actions */}
            <Card>
              <h3 className="font-semibold text-[var(--foreground)] mb-4">Actions</h3>
              <div className="space-y-3">
                {invoice.status === 'UNPAID' && (
                  <Button className="w-full" onClick={() => setShowPayModal(true)}>
                    <CreditCard className="w-4 h-4" />
                    Pay Now
                  </Button>
                )}
                <Button variant="secondary" className="w-full" onClick={handleDownload}>
                  <Download className="w-4 h-4" />
                  Download PDF
                </Button>
              </div>
            </Card>

            {/* Quick Links */}
            <Card>
              <h3 className="font-semibold text-[var(--foreground)] mb-4">Related</h3>
              <div className="space-y-2">
                <Link
                  href={`/dashboard/shipments/${invoice.shipment_id}`}
                  className="flex items-center gap-2 p-3 bg-[var(--background)] rounded-lg hover:bg-[var(--card-hover)] transition-colors"
                >
                  <FileText className="w-4 h-4 text-[var(--primary)]" />
                  <span className="text-sm">View Shipment</span>
                </Link>
                {invoice.status === 'PAID' && (
                  <Link
                    href="/dashboard/bills-of-lading"
                    className="flex items-center gap-2 p-3 bg-[var(--background)] rounded-lg hover:bg-[var(--card-hover)] transition-colors"
                  >
                    <FileText className="w-4 h-4 text-[var(--primary)]" />
                    <span className="text-sm">View Bill of Lading</span>
                  </Link>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <Modal
        isOpen={showPayModal}
        onClose={() => setShowPayModal(false)}
        title="Record Payment"
        size="md"
      >
        <div className="space-y-4">
          <div className="p-4 bg-[var(--background)] rounded-lg">
            <p className="text-sm text-[var(--secondary)]">Amount to Pay</p>
            <p className="text-2xl font-bold text-[var(--primary)]">
              ${invoice.total_amount.toLocaleString()}
            </p>
          </div>

          <Select
            label="Payment Method"
            value={paymentData.payment_method}
            onChange={(e) =>
              setPaymentData({ ...paymentData, payment_method: e.target.value })
            }
            options={[
              { value: 'Bank Transfer', label: 'Bank Transfer' },
              { value: 'Credit Card', label: 'Credit Card' },
              { value: 'PayPal', label: 'PayPal' },
              { value: 'Wire Transfer', label: 'Wire Transfer' },
            ]}
          />

          <Input
            label="Payment Reference"
            placeholder="Transaction ID or reference number"
            value={paymentData.payment_reference}
            onChange={(e) =>
              setPaymentData({ ...paymentData, payment_reference: e.target.value })
            }
            required
          />

          <Input
            label="Notes (Optional)"
            placeholder="Any additional notes"
            value={paymentData.payment_notes || ''}
            onChange={(e) =>
              setPaymentData({ ...paymentData, payment_notes: e.target.value })
            }
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" onClick={() => setShowPayModal(false)}>
              Cancel
            </Button>
            <Button onClick={handlePayment} loading={paying}>
              Confirm Payment
            </Button>
          </div>
        </div>
      </Modal>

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
