'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Anchor,
  Ship,
  Calendar,
  Package,
  Save,
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Badge, Button, PageLoader, Input, Toast, Modal } from '@/components/ui';
import { adminBillOfLadingApi } from '@/lib/api';
import { BillOfLading } from '@/lib/types';

export default function AdminBillOfLadingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bl, setBl] = useState<BillOfLading | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Form fields - match API expected fields
  const [formData, setFormData] = useState({
    vessel_name: '',
    voyage_number: '',
    carrier_name: '',
    carrier_scac_code: '',
    booking_number: '',
    container_numbers: '',
    seal_numbers: '',
  });

  useEffect(() => {
    loadBillOfLading();
  }, [id]);

  const loadBillOfLading = async () => {
    try {
      // Fetch all BLs and find the one we need (no getById endpoint exists)
      const response = await adminBillOfLadingApi.list();
      const foundBl = response.bills_of_lading?.find((b) => String(b.id) === String(id));
      
      if (!foundBl) {
        setToast({ message: 'Bill of lading not found', type: 'error' });
        setLoading(false);
        return;
      }
      
      setBl(foundBl);

      setFormData({
        vessel_name: foundBl.vessel_name || '',
        voyage_number: foundBl.voyage_number || '',
        carrier_name: foundBl.carrier_name || '',
        carrier_scac_code: foundBl.carrier_scac_code || '',
        booking_number: foundBl.booking_number || '',
        container_numbers: foundBl.container_numbers || '',
        seal_numbers: foundBl.seal_numbers || '',
      });
    } catch (error) {
      console.error('Failed to load bill of lading:', error);
      setToast({ message: 'Failed to load bill of lading', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setShowConfirmModal(true);
  };

  const confirmSave = async () => {
    setSaving(true);
    setShowConfirmModal(false);

    try {
      await adminBillOfLadingApi.update(id, formData);
      setToast({ message: 'Bill of lading updated successfully', type: 'success' });
      loadBillOfLading();
    } catch (error) {
      console.error('Failed to update bill of lading:', error);
      setToast({ message: 'Failed to update bill of lading', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  if (!bl) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Bill of lading not found</h2>
          <p className="text-[var(--secondary)] mb-4">
            The bill of lading you&apos;re looking for doesn&apos;t exist.
          </p>
          <Button onClick={() => router.push('/admin/bills-of-lading')}>
            Back to Bills of Lading
          </Button>
        </Card>
      </div>
    );
  }

  // Admin can edit BL details when status is DRAFT or ISSUED
  const isEditable = bl.status === 'DRAFT' || bl.status === 'ISSUED';

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header
        title={`Bill of Lading ${bl.bl_number}`}
        subtitle={isEditable ? 'Edit bill of lading details' : 'View bill of lading details'}
      />

      <div className="p-6 max-w-5xl">
        {/* Back Button */}
        <div className="flex justify-between items-center mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push('/admin/bills-of-lading')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Bills of Lading
          </Button>
        </div>

        {/* BL Header */}
        <Card className="p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Anchor className="w-6 h-6 text-[var(--primary)]" />
                <h2 className="text-xl font-bold text-[var(--foreground)]">
                  {bl.bl_number}
                </h2>
                <Badge status={bl.status} />
              </div>
              <p className="text-sm text-[var(--secondary)]">
                Shipment: {bl.shipment?.tracking_number || 'N/A'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-[var(--secondary)]">Issue Date</p>
              <p className="font-medium">
                {bl.issue_date
                  ? new Date(bl.issue_date).toLocaleDateString()
                  : 'Not issued'}
              </p>
            </div>
          </div>
        </Card>

        {/* Vessel & Voyage Information */}
        <Card className="p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Ship className="w-5 h-5 text-[var(--primary)]" />
            Vessel & Voyage Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--secondary)] mb-1">
                Vessel Name
              </label>
              {isEditable ? (
                <Input
                  value={formData.vessel_name}
                  onChange={(e) => handleInputChange('vessel_name', e.target.value)}
                  placeholder="Enter vessel name"
                />
              ) : (
                <p className="font-medium">{bl.vessel_name || 'Not assigned'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--secondary)] mb-1">
                Voyage Number
              </label>
              {isEditable ? (
                <Input
                  value={formData.voyage_number}
                  onChange={(e) =>
                    handleInputChange('voyage_number', e.target.value)
                  }
                  placeholder="Enter voyage number"
                />
              ) : (
                <p className="font-medium">{bl.voyage_number || 'N/A'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--secondary)] mb-1">
                Carrier Name
              </label>
              {isEditable ? (
                <Input
                  value={formData.carrier_name}
                  onChange={(e) =>
                    handleInputChange('carrier_name', e.target.value)
                  }
                  placeholder="Enter carrier name"
                />
              ) : (
                <p className="font-medium">{bl.carrier_name || 'Not assigned'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--secondary)] mb-1">
                Carrier SCAC Code
              </label>
              {isEditable ? (
                <Input
                  value={formData.carrier_scac_code}
                  onChange={(e) =>
                    handleInputChange('carrier_scac_code', e.target.value)
                  }
                  placeholder="Enter SCAC code"
                />
              ) : (
                <p className="font-medium font-mono">{bl.carrier_scac_code || 'N/A'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--secondary)] mb-1">
                Booking Number
              </label>
              {isEditable ? (
                <Input
                  value={formData.booking_number}
                  onChange={(e) =>
                    handleInputChange('booking_number', e.target.value)
                  }
                  placeholder="Enter booking number"
                />
              ) : (
                <p className="font-medium font-mono">{bl.booking_number || 'N/A'}</p>
              )}
            </div>
          </div>
        </Card>

        {/* Container Information */}
        <Card className="p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-[var(--primary)]" />
            Container Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--secondary)] mb-1">
                Container Numbers
              </label>
              {isEditable ? (
                <Input
                  value={formData.container_numbers}
                  onChange={(e) =>
                    handleInputChange('container_numbers', e.target.value)
                  }
                  placeholder="e.g., ABCD1234567"
                />
              ) : (
                <p className="font-medium font-mono">
                  {bl.container_numbers || 'N/A'}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--secondary)] mb-1">
                Seal Numbers
              </label>
              {isEditable ? (
                <Input
                  value={formData.seal_numbers}
                  onChange={(e) =>
                    handleInputChange('seal_numbers', e.target.value)
                  }
                  placeholder="Enter seal numbers"
                />
              ) : (
                <p className="font-medium font-mono">{bl.seal_numbers || 'N/A'}</p>
              )}
            </div>
          </div>
        </Card>

        {/* Port Information - Display Only */}
        <Card className="p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[var(--primary)]" />
            Port Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--secondary)] mb-1">
                Port of Loading
              </label>
              <p className="font-medium">{bl.port_of_loading || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--secondary)] mb-1">
                Port of Discharge
              </label>
              <p className="font-medium">{bl.port_of_discharge || 'N/A'}</p>
            </div>
          </div>
        </Card>

        {/* Cargo Summary (from shipment) */}
        {bl.shipment && (
          <Card className="p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Cargo Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-[var(--secondary)]">Description</p>
                <p className="font-medium">
                  {bl.shipment.cargo_description || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-[var(--secondary)]">Weight</p>
                <p className="font-medium">{bl.shipment.weight || 'N/A'} kg</p>
              </div>
              <div>
                <p className="text-sm text-[var(--secondary)]">Volume</p>
                <p className="font-medium">{bl.shipment.volume || 'N/A'} m³</p>
              </div>
              <div>
                <p className="text-sm text-[var(--secondary)]">Packages</p>
                <p className="font-medium">
                  {bl.shipment.number_of_packages || 'N/A'}
                </p>
              </div>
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
            Are you sure you want to update this bill of lading?
          </p>
          <div className="bg-[var(--accent)] p-4 rounded-lg">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-[var(--secondary)]">Vessel:</span>
                <span className="ml-2 font-medium">
                  {formData.vessel_name || 'Not set'}
                </span>
              </div>
              <div>
                <span className="text-[var(--secondary)]">Voyage:</span>
                <span className="ml-2 font-medium">
                  {formData.voyage_number || 'Not set'}
                </span>
              </div>
              <div>
                <span className="text-[var(--secondary)]">Container:</span>
                <span className="ml-2 font-medium">
                  {formData.container_numbers || 'Not set'}
                </span>
              </div>
              <div>
                <span className="text-[var(--secondary)]">Seal:</span>
                <span className="ml-2 font-medium">
                  {formData.seal_numbers || 'Not set'}
                </span>
              </div>
            </div>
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
