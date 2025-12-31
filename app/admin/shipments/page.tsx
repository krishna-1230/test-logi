'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Package, Search, Filter } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Badge, Button, PageLoader, Input, Select } from '@/components/ui';
import { adminShipmentApi } from '@/lib/api';
import { Shipment } from '@/lib/types';

export default function AdminShipmentsPage() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [filteredShipments, setFilteredShipments] = useState<Shipment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [approvalFilter, setApprovalFilter] = useState(searchParams.get('approval_status') || '');

  useEffect(() => {
    loadShipments();
  }, []);

  useEffect(() => {
    filterShipments();
  }, [shipments, searchTerm, statusFilter, approvalFilter]);

  const loadShipments = async () => {
    try {
      const response = await adminShipmentApi.list();
      setShipments(response.shipments || []);
    } catch (error) {
      console.error('Failed to load shipments:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterShipments = () => {
    let filtered = [...shipments];

    if (searchTerm) {
      filtered = filtered.filter(
        (s) =>
          s.shipment_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.origin_city.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.destination_city.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter) {
      filtered = filtered.filter((s) => s.status === statusFilter);
    }

    if (approvalFilter) {
      filtered = filtered.filter((s) => s.approval_status === approvalFilter);
    }

    setFilteredShipments(filtered);
  };

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header title="All Shipments" subtitle="Manage and approve shipment requests" />

      <div className="p-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
            <Input
              placeholder="Search shipments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: '', label: 'All Status' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'APPROVED', label: 'Approved' },
              { value: 'UNPAID', label: 'Unpaid' },
              { value: 'PAID', label: 'Paid' },
              { value: 'IN_TRANSIT', label: 'In Transit' },
              { value: 'DELIVERED', label: 'Delivered' },
              { value: 'DECLINED', label: 'Declined' },
              { value: 'CANCELLED', label: 'Cancelled' },
            ]}
            className="w-full sm:w-40"
          />
          <Select
            value={approvalFilter}
            onChange={(e) => setApprovalFilter(e.target.value)}
            options={[
              { value: '', label: 'All Approval' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'APPROVED', label: 'Approved' },
              { value: 'DECLINED', label: 'Declined' },
            ]}
            className="w-full sm:w-40"
          />
        </div>

        {/* Shipments Table */}
        {filteredShipments.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="w-16 h-16 bg-[var(--primary)]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-[var(--primary)]" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              No shipments found
            </h3>
            <p className="text-[var(--secondary)]">
              Try adjusting your search or filter criteria.
            </p>
          </Card>
        ) : (
          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Shipment #</th>
                    <th>Route</th>
                    <th>Cargo</th>
                    <th>Mode</th>
                    <th>Status</th>
                    <th>Approval</th>
                    <th>Created</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredShipments.map((shipment) => (
                    <tr key={shipment.id}>
                      <td>
                        <span className="font-medium text-[var(--foreground)]">
                          {shipment.shipment_number}
                        </span>
                      </td>
                      <td>
                        <div className="text-sm">
                          <p className="text-[var(--foreground)]">{shipment.origin_city}</p>
                          <p className="text-[var(--secondary)]">→ {shipment.destination_city}</p>
                        </div>
                      </td>
                      <td>
                        <div className="text-sm">
                          <p className="text-[var(--foreground)]">{shipment.cargo_type}</p>
                          <p className="text-[var(--secondary)]">{shipment.cargo_weight} kg</p>
                        </div>
                      </td>
                      <td>
                        <span className="text-sm">{shipment.shipping_mode}</span>
                      </td>
                      <td>
                        <Badge status={shipment.status} />
                      </td>
                      <td>
                        <Badge status={shipment.approval_status} />
                      </td>
                      <td>
                        <span className="text-sm text-[var(--secondary)]">
                          {new Date(shipment.created_at).toLocaleDateString()}
                        </span>
                      </td>
                      <td>
                        <Link href={`/admin/shipments/${shipment.id}`}>
                          <Button variant="ghost" size="sm">
                            {shipment.approval_status === 'PENDING' ? 'Review' : 'View'}
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
