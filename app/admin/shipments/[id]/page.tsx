'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Package,
  MapPin,
  Truck,
  User,
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Badge, Button, PageLoader, Toast, Modal, Input } from '@/components/ui';
import { adminShipmentApi } from '@/lib/api';
import { Shipment } from '@/lib/types';

export default function AdminShipmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    loadShipment();
  }, [params.id]);

  const loadShipment = async () => {
    try {
      const data = await adminShipmentApi.get(params.id as string);
      setShipment(data);
    } catch (error) {
      console.error('Failed to load shipment:', error);
      setToast({ message: 'Failed to load shipment details', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    setProcessing(true);
    try {
      await adminShipmentApi.approve(params.id as string, adminNotes);
      setToast({ message: 'Shipment approved and invoice generated!', type: 'success' });
      setShowApproveModal(false);
      setAdminNotes('');
      loadShipment();
    } catch (error: any) {
      setToast({
        message: error.response?.data?.error || 'Failed to approve shipment',
        type: 'error',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleDecline = async () => {
    if (!adminNotes.trim()) {
      setToast({ message: 'Please provide a reason for declining', type: 'error' });
      return;
    }
    setProcessing(true);
    try {
      await adminShipmentApi.decline(params.id as string, adminNotes);
      setToast({ message: 'Shipment declined', type: 'success' });
      setShowDeclineModal(false);
      setAdminNotes('');
      loadShipment();
    } catch (error: any) {
      setToast({
        message: error.response?.data?.error || 'Failed to decline shipment',
        type: 'error',
      });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  if (!shipment) {
    return (
      <div className="min-h-screen bg-[var(--background)]">
        <Header title="Shipment Not Found" />
        <div className="p-6">
          <Card className="p-12 text-center">
            <AlertCircle className="w-16 h-16 text-[var(--error)] mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              Shipment Not Found
            </h3>
            <Link href="/admin/shipments">
              <Button>Back to Shipments</Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header
        title={shipment.shipment_number}
        subtitle={`${shipment.origin_city} → ${shipment.destination_city}`}
      />

      <div className="p-6">
        <Link
          href="/admin/shipments"
          className="inline-flex items-center gap-2 text-[var(--secondary)] hover:text-[var(--foreground)] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shipments
        </Link>

        {/* Status & Actions Bar */}
        <Card className="p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Badge status={shipment.status} />
              <Badge status={shipment.approval_status} />
              <Badge status={shipment.payment_status} />
            </div>
            {shipment.approval_status === 'PENDING' && (
              <div className="flex gap-2">
                <Button variant="success" onClick={() => setShowApproveModal(true)}>
                  <CheckCircle className="w-4 h-4" />
                  Approve
                </Button>
                <Button variant="error" onClick={() => setShowDeclineModal(true)}>
                  <XCircle className="w-4 h-4" />
                  Decline
                </Button>
              </div>
            )}
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Cargo Details */}
            <Card>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
                  <Package className="w-5 h-5 text-[var(--primary)]" />
                </div>
                <h3 className="font-semibold text-[var(--foreground)]">Cargo Details</h3>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-[var(--secondary)]">Cargo Type</p>
                  <p className="font-medium">{shipment.cargo_type}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--secondary)]">Weight</p>
                  <p className="font-medium">{shipment.cargo_weight} kg</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--secondary)]">Volume</p>
                  <p className="font-medium">{shipment.cargo_volume} m³</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--secondary)]">Value</p>
                  <p className="font-medium">${shipment.cargo_value.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--secondary)]">Quantity</p>
                  <p className="font-medium">{shipment.cargo_quantity} units</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--secondary)]">Packaging</p>
                  <p className="font-medium">{shipment.packaging_type}</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[var(--border)]">
                <p className="text-sm text-[var(--secondary)]">Description</p>
                <p className="mt-1">{shipment.cargo_description}</p>
              </div>
            </Card>

            {/* Route Details */}
            <Card>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-[var(--primary)]" />
                </div>
                <h3 className="font-semibold text-[var(--foreground)]">Route Details</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-4 bg-[var(--background)] rounded-lg">
                  <p className="text-sm font-medium text-[var(--primary)] mb-3">ORIGIN</p>
                  <p className="font-semibold text-lg">{shipment.origin_city}</p>
                  <p className="text-[var(--secondary)]">{shipment.origin_country}</p>
                  <p className="text-sm text-[var(--muted)] mt-1">Port: {shipment.origin_port}</p>
                </div>
                <div className="p-4 bg-[var(--background)] rounded-lg">
                  <p className="text-sm font-medium text-[var(--success)] mb-3">DESTINATION</p>
                  <p className="font-semibold text-lg">{shipment.destination_city}</p>
                  <p className="text-[var(--secondary)]">{shipment.destination_country}</p>
                  <p className="text-sm text-[var(--muted)] mt-1">Port: {shipment.destination_port}</p>
                </div>
              </div>
            </Card>

            {/* Shipping Details */}
            <Card>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
                  <Truck className="w-5 h-5 text-[var(--primary)]" />
                </div>
                <h3 className="font-semibold text-[var(--foreground)]">Shipping Details</h3>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-[var(--secondary)]">Mode</p>
                  <p className="font-medium">{shipment.shipping_mode}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--secondary)]">Service</p>
                  <p className="font-medium">{shipment.service_type}</p>
                </div>
                <div>
                  <p className="text-sm text-[var(--secondary)]">Incoterms</p>
                  <p className="font-medium">{shipment.incoterms}</p>
                </div>
                {shipment.container_type && (
                  <div>
                    <p className="text-sm text-[var(--secondary)]">Container</p>
                    <p className="font-medium">{shipment.container_type}</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Contact Information */}
            <Card>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-[var(--primary)]" />
                </div>
                <h3 className="font-semibold text-[var(--foreground)]">Contact Information</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <p className="text-sm font-medium text-[var(--primary)] mb-3">SHIPPER</p>
                  <p className="font-medium">{shipment.shipper_name}</p>
                  <p className="text-[var(--secondary)] text-sm">{shipment.shipper_email}</p>
                  <p className="text-[var(--secondary)] text-sm">{shipment.shipper_phone}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-[var(--success)] mb-3">CONSIGNEE</p>
                  <p className="font-medium">{shipment.consignee_name}</p>
                  <p className="text-[var(--secondary)] text-sm">{shipment.consignee_email}</p>
                  <p className="text-[var(--secondary)] text-sm">{shipment.consignee_phone}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Additional Services */}
            <Card>
              <h3 className="font-semibold text-[var(--foreground)] mb-4">Additional Services</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-[var(--background)] rounded-lg">
                  <span className="text-sm">Insurance</span>
                  {shipment.insurance_required ? (
                    <span className="text-sm font-medium text-[var(--success)]">
                      ${shipment.insurance_value?.toLocaleString()}
                    </span>
                  ) : (
                    <span className="text-sm text-[var(--muted)]">Not required</span>
                  )}
                </div>
                <div className="flex items-center justify-between p-3 bg-[var(--background)] rounded-lg">
                  <span className="text-sm">Customs Clearance</span>
                  <span className={`text-sm font-medium ${shipment.customs_clearance_required ? 'text-[var(--success)]' : 'text-[var(--muted)]'}`}>
                    {shipment.customs_clearance_required ? 'Required' : 'Not required'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Timeline */}
            <Card>
              <h3 className="font-semibold text-[var(--foreground)] mb-4">Timeline</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-[var(--muted)]" />
                  <div>
                    <p className="text-sm text-[var(--secondary)]">Created</p>
                    <p className="text-sm font-medium">
                      {new Date(shipment.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-[var(--muted)]" />
                  <div>
                    <p className="text-sm text-[var(--secondary)]">Last Updated</p>
                    <p className="text-sm font-medium">
                      {new Date(shipment.updated_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Admin Notes */}
            {shipment.admin_notes && (
              <Card>
                <h3 className="font-semibold text-[var(--foreground)] mb-4">Admin Notes</h3>
                <p className="text-sm text-[var(--secondary)]">{shipment.admin_notes}</p>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Approve Modal */}
      <Modal
        isOpen={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        title="Approve Shipment"
      >
        <div className="space-y-4">
          <p className="text-[var(--secondary)]">
            Approving this shipment will automatically generate an invoice with calculated freight charges.
          </p>
          <Input
            label="Admin Notes (Optional)"
            placeholder="Add any notes about this approval"
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowApproveModal(false)}>
              Cancel
            </Button>
            <Button variant="success" onClick={handleApprove} loading={processing}>
              Approve Shipment
            </Button>
          </div>
        </div>
      </Modal>

      {/* Decline Modal */}
      <Modal
        isOpen={showDeclineModal}
        onClose={() => setShowDeclineModal(false)}
        title="Decline Shipment"
      >
        <div className="space-y-4">
          <p className="text-[var(--secondary)]">
            Please provide a reason for declining this shipment request.
          </p>
          <Input
            label="Reason for Decline"
            placeholder="e.g., Missing documentation, Invalid cargo details"
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            required
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowDeclineModal(false)}>
              Cancel
            </Button>
            <Button variant="error" onClick={handleDecline} loading={processing}>
              Decline Shipment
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
