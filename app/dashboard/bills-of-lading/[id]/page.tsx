'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  Ship,
  FileText,
  AlertCircle,
  Package,
  Calendar,
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Badge, Button, PageLoader, Toast } from '@/components/ui';
import { billOfLadingApi } from '@/lib/api';
import { BillOfLading } from '@/lib/types';

export default function BillOfLadingDetailPage() {
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [bl, setBl] = useState<BillOfLading | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    loadBillOfLading();
  }, [params.id]);

  const loadBillOfLading = async () => {
    try {
      const data = await billOfLadingApi.get(params.id as string);
      setBl(data);
    } catch (error) {
      console.error('Failed to load bill of lading:', error);
      setToast({ message: 'Failed to load bill of lading details', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!bl) return;
    try {
      const blob = await billOfLadingApi.downloadPdf(bl.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BillOfLading_${bl.bl_number}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      setToast({ message: 'Failed to download bill of lading', type: 'error' });
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  if (!bl) {
    return (
      <div className="min-h-screen bg-[var(--background)]">
        <Header title="Bill of Lading Not Found" />
        <div className="p-6">
          <Card className="p-12 text-center">
            <AlertCircle className="w-16 h-16 text-[var(--error)] mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              Bill of Lading Not Found
            </h3>
            <p className="text-[var(--secondary)] mb-6">
              The Bill of Lading you&apos;re looking for doesn&apos;t exist.
            </p>
            <Link href="/dashboard/bills-of-lading">
              <Button>Back to Bills of Lading</Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header title={bl.bl_number} subtitle="Bill of Lading Details" />

      <div className="p-6">
        <Link
          href="/dashboard/bills-of-lading"
          className="inline-flex items-center gap-2 text-[var(--secondary)] hover:text-[var(--foreground)] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Bills of Lading
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* BL Header */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[var(--foreground)]">
                    {bl.bl_number}
                  </h2>
                  <p className="text-[var(--secondary)]">
                    Issued on {new Date(bl.created_at).toLocaleDateString()}
                  </p>
                </div>
                <Badge status={bl.status} />
              </div>
            </Card>

            {/* Vessel Information */}
            <Card>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
                  <Ship className="w-5 h-5 text-[var(--primary)]" />
                </div>
                <h3 className="font-semibold text-[var(--foreground)]">Vessel Information</h3>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-[var(--secondary)]">Vessel Name</p>
                  <p className="font-medium">{bl.vessel_name || 'Not assigned'}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--secondary)]">Voyage Number</p>
                  <p className="font-medium">{bl.voyage_number || 'Not assigned'}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--secondary)]">Carrier</p>
                  <p className="font-medium">{bl.carrier_name || 'Not assigned'}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--secondary)]">SCAC Code</p>
                  <p className="font-medium">{bl.carrier_scac_code || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--secondary)]">Booking Number</p>
                  <p className="font-medium">{bl.booking_number || '-'}</p>
                </div>
              </div>
            </Card>

            {/* Container Information */}
            <Card>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
                  <Package className="w-5 h-5 text-[var(--primary)]" />
                </div>
                <h3 className="font-semibold text-[var(--foreground)]">Container Information</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-[var(--secondary)]">Container Numbers</p>
                  <p className="font-medium">{bl.container_numbers || 'Not assigned'}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--secondary)]">Seal Numbers</p>
                  <p className="font-medium">{bl.seal_numbers || 'Not assigned'}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Actions */}
            <Card>
              <h3 className="font-semibold text-[var(--foreground)] mb-4">Actions</h3>
              <Button className="w-full" onClick={handleDownload}>
                <Download className="w-4 h-4" />
                Download PDF
              </Button>
            </Card>

            {/* Timeline */}
            <Card>
              <h3 className="font-semibold text-[var(--foreground)] mb-4">Timeline</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-[var(--muted)]" />
                  <div>
                    <p className="text-sm text-[var(--secondary)]">Issued</p>
                    <p className="text-sm font-medium">
                      {new Date(bl.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-[var(--muted)]" />
                  <div>
                    <p className="text-sm text-[var(--secondary)]">Last Updated</p>
                    <p className="text-sm font-medium">
                      {new Date(bl.updated_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Related Documents */}
            <Card>
              <h3 className="font-semibold text-[var(--foreground)] mb-4">Related Documents</h3>
              <div className="space-y-2">
                <Link
                  href={`/dashboard/shipments/${bl.shipment_id}`}
                  className="flex items-center gap-2 p-3 bg-[var(--background)] rounded-lg hover:bg-[var(--card-hover)] transition-colors"
                >
                  <FileText className="w-4 h-4 text-[var(--primary)]" />
                  <span className="text-sm">View Shipment</span>
                </Link>
                <Link
                  href={`/dashboard/invoices/${bl.invoice_id}`}
                  className="flex items-center gap-2 p-3 bg-[var(--background)] rounded-lg hover:bg-[var(--card-hover)] transition-colors"
                >
                  <FileText className="w-4 h-4 text-[var(--primary)]" />
                  <span className="text-sm">View Invoice</span>
                </Link>
              </div>
            </Card>
          </div>
        </div>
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
