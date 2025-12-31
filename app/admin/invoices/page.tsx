'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, Search } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Badge, Button, PageLoader, Input, Select } from '@/components/ui';
import { adminInvoiceApi } from '@/lib/api';
import { Invoice } from '@/lib/types';

export default function AdminInvoicesPage() {
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    loadInvoices();
  }, []);

  useEffect(() => {
    filterInvoices();
  }, [invoices, searchTerm, statusFilter]);

  const loadInvoices = async () => {
    try {
      const response = await adminInvoiceApi.list();
      setInvoices(response.invoices || []);
    } catch (error) {
      console.error('Failed to load invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterInvoices = () => {
    let filtered = [...invoices];

    if (searchTerm) {
      filtered = filtered.filter((i) =>
        i.invoice_number.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter) {
      filtered = filtered.filter((i) => i.status === statusFilter);
    }

    setFilteredInvoices(filtered);
  };

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header title="All Invoices" subtitle="View and manage all invoices" />

      <div className="p-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
            <Input
              placeholder="Search invoices..."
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
              { value: 'UNPAID', label: 'Unpaid' },
              { value: 'PAID', label: 'Paid' },
              { value: 'CANCELLED', label: 'Cancelled' },
            ]}
            className="w-full sm:w-48"
          />
        </div>

        {/* Invoices Table */}
        {filteredInvoices.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="w-16 h-16 bg-[var(--primary)]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-[var(--primary)]" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              No invoices found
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
                    <th>Invoice #</th>
                    <th>Subtotal</th>
                    <th>Tax</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td>
                        <span className="font-medium text-[var(--foreground)]">
                          {invoice.invoice_number}
                        </span>
                      </td>
                      <td>
                        <span className="text-sm">${invoice.subtotal.toLocaleString()}</span>
                      </td>
                      <td>
                        <span className="text-sm">${invoice.tax_amount.toLocaleString()}</span>
                      </td>
                      <td>
                        <span className="font-semibold text-[var(--foreground)]">
                          ${invoice.total_amount.toLocaleString()}
                        </span>
                      </td>
                      <td>
                        <Badge status={invoice.status} />
                      </td>
                      <td>
                        <span className="text-sm text-[var(--secondary)]">
                          {new Date(invoice.created_at).toLocaleDateString()}
                        </span>
                      </td>
                      <td>
                        <Link href={`/admin/invoices/${invoice.id}`}>
                          <Button variant="ghost" size="sm">
                            {invoice.status === 'UNPAID' ? 'Edit' : 'View'}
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
