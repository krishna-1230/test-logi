'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileCheck, Search, Download } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Badge, Button, PageLoader, Input, Select } from '@/components/ui';
import { billOfLadingApi } from '@/lib/api';
import { BillOfLading } from '@/lib/types';

export default function BillsOfLadingPage() {
  const [loading, setLoading] = useState(true);
  const [bills, setBills] = useState<BillOfLading[]>([]);
  const [filteredBills, setFilteredBills] = useState<BillOfLading[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    loadBills();
  }, []);

  useEffect(() => {
    filterBills();
  }, [bills, searchTerm, statusFilter]);

  const loadBills = async () => {
    try {
      const response = await billOfLadingApi.list();
      setBills(response.bills_of_lading || []);
    } catch (error) {
      console.error('Failed to load bills of lading:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterBills = () => {
    let filtered = [...bills];

    if (searchTerm) {
      filtered = filtered.filter(
        (b) =>
          b.bl_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
          b.vessel_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter) {
      filtered = filtered.filter((b) => b.status === statusFilter);
    }

    setFilteredBills(filtered);
  };

  const handleDownload = async (id: string, blNumber: string) => {
    try {
      const blob = await billOfLadingApi.downloadPdf(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BillOfLading_${blNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to download bill of lading:', error);
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header title="Bills of Lading" subtitle="View and download your shipping documents" />

      <div className="p-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
            <Input
              placeholder="Search by BL number or vessel..."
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
              { value: 'DRAFT', label: 'Draft' },
              { value: 'ISSUED', label: 'Issued' },
              { value: 'RELEASED', label: 'Released' },
              { value: 'SURRENDERED', label: 'Surrendered' },
            ]}
            className="w-full sm:w-48"
          />
        </div>

        {/* Bills List */}
        {filteredBills.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="w-16 h-16 bg-[var(--primary)]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileCheck className="w-8 h-8 text-[var(--primary)]" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              {bills.length === 0 ? 'No Bills of Lading yet' : 'No matching Bills of Lading'}
            </h3>
            <p className="text-[var(--secondary)]">
              {bills.length === 0
                ? 'Bills of Lading will appear here once you complete payment for your invoices.'
                : 'Try adjusting your search or filter criteria.'}
            </p>
          </Card>
        ) : (
          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>BL Number</th>
                    <th>Vessel</th>
                    <th>Voyage</th>
                    <th>Status</th>
                    <th>Issued Date</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBills.map((bl) => (
                    <tr key={bl.id}>
                      <td>
                        <span className="font-medium text-[var(--foreground)]">
                          {bl.bl_number}
                        </span>
                      </td>
                      <td>
                        <span className="text-sm">
                          {bl.vessel_name || '-'}
                        </span>
                      </td>
                      <td>
                        <span className="text-sm">
                          {bl.voyage_number || '-'}
                        </span>
                      </td>
                      <td>
                        <Badge status={bl.status} />
                      </td>
                      <td>
                        <span className="text-sm text-[var(--secondary)]">
                          {new Date(bl.created_at).toLocaleDateString()}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <Link href={`/dashboard/bills-of-lading/${bl.id}`}>
                            <Button variant="ghost" size="sm">
                              View
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(bl.id, bl.bl_number)}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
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
