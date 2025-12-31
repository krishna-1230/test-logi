'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Package,
  FileText,
  FileCheck,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Badge, Button, PageLoader } from '@/components/ui';
import { useAuth } from '@/lib/auth-context';
import { adminShipmentApi, adminInvoiceApi, adminBillOfLadingApi } from '@/lib/api';
import { Shipment, Invoice, BillOfLading } from '@/lib/types';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalShipments: 0,
    pendingApproval: 0,
    unpaidInvoices: 0,
    issuedBLs: 0,
  });
  const [pendingShipments, setPendingShipments] = useState<Shipment[]>([]);
  const [recentInvoices, setRecentInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [shipmentsRes, invoicesRes, blsRes] = await Promise.all([
        adminShipmentApi.list(),
        adminInvoiceApi.list(),
        adminBillOfLadingApi.list(),
      ]);

      const shipments = shipmentsRes.shipments || [];
      const invoices = invoicesRes.invoices || [];
      const bls = blsRes.bills_of_lading || [];

      setStats({
        totalShipments: shipments.length,
        pendingApproval: shipments.filter((s) => s.approval_status === 'PENDING').length,
        unpaidInvoices: invoices.filter((i) => i.status === 'UNPAID').length,
        issuedBLs: bls.filter((b) => b.status === 'ISSUED').length,
      });

      setPendingShipments(shipments.filter((s) => s.approval_status === 'PENDING').slice(0, 5));
      setRecentInvoices(invoices.slice(0, 5));
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header
        title="Admin Dashboard"
        subtitle={`Welcome back, ${user?.name || 'Administrator'}`}
      />

      <div className="p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--secondary)]">Total Shipments</p>
                <p className="text-3xl font-bold text-[var(--foreground)] mt-1">
                  {stats.totalShipments}
                </p>
              </div>
              <div className="w-12 h-12 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-[var(--primary)]" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--secondary)]">Pending Approval</p>
                <p className="text-3xl font-bold text-[var(--warning)] mt-1">
                  {stats.pendingApproval}
                </p>
              </div>
              <div className="w-12 h-12 bg-[var(--warning)]/10 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-[var(--warning)]" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--secondary)]">Unpaid Invoices</p>
                <p className="text-3xl font-bold text-[var(--error)] mt-1">
                  {stats.unpaidInvoices}
                </p>
              </div>
              <div className="w-12 h-12 bg-[var(--error)]/10 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-[var(--error)]" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--secondary)]">Bills of Lading</p>
                <p className="text-3xl font-bold text-[var(--success)] mt-1">
                  {stats.issuedBLs}
                </p>
              </div>
              <div className="w-12 h-12 bg-[var(--success)]/10 rounded-lg flex items-center justify-center">
                <FileCheck className="w-6 h-6 text-[var(--success)]" />
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/admin/shipments?approval_status=PENDING">
              <Button>
                <Clock className="w-4 h-4" />
                Review Pending ({stats.pendingApproval})
              </Button>
            </Link>
            <Link href="/admin/shipments">
              <Button variant="secondary">
                <Package className="w-4 h-4" />
                All Shipments
              </Button>
            </Link>
            <Link href="/admin/invoices">
              <Button variant="secondary">
                <FileText className="w-4 h-4" />
                All Invoices
              </Button>
            </Link>
            <Link href="/admin/bills-of-lading">
              <Button variant="secondary">
                <FileCheck className="w-4 h-4" />
                All Bills of Lading
              </Button>
            </Link>
          </div>
        </div>

        {/* Pending Shipments & Recent Invoices */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pending Shipments */}
          <Card padding="none">
            <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-[var(--warning)]" />
                <h3 className="font-semibold text-[var(--foreground)]">Pending Approval</h3>
              </div>
              <Link
                href="/admin/shipments?approval_status=PENDING"
                className="text-sm text-[var(--primary)] hover:underline flex items-center gap-1"
              >
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {pendingShipments.length === 0 ? (
                <div className="p-8 text-center text-[var(--secondary)]">
                  <CheckCircle className="w-12 h-12 text-[var(--success)] mx-auto mb-3" />
                  <p>No pending shipments to review!</p>
                </div>
              ) : (
                pendingShipments.map((shipment) => (
                  <Link
                    key={shipment.id}
                    href={`/admin/shipments/${shipment.id}`}
                    className="block p-4 hover:bg-[var(--card-hover)] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-[var(--foreground)]">
                          {shipment.shipment_number}
                        </p>
                        <p className="text-sm text-[var(--secondary)]">
                          {shipment.origin_city} → {shipment.destination_city}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{shipment.cargo_type}</p>
                        <p className="text-xs text-[var(--muted)]">
                          {new Date(shipment.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </Card>

          {/* Recent Invoices */}
          <Card padding="none">
            <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
              <h3 className="font-semibold text-[var(--foreground)]">Recent Invoices</h3>
              <Link
                href="/admin/invoices"
                className="text-sm text-[var(--primary)] hover:underline flex items-center gap-1"
              >
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {recentInvoices.length === 0 ? (
                <div className="p-8 text-center text-[var(--secondary)]">
                  No invoices yet
                </div>
              ) : (
                recentInvoices.map((invoice) => (
                  <Link
                    key={invoice.id}
                    href={`/admin/invoices/${invoice.id}`}
                    className="block p-4 hover:bg-[var(--card-hover)] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-[var(--foreground)]">
                          {invoice.invoice_number}
                        </p>
                        <p className="text-sm text-[var(--secondary)]">
                          ${invoice.total_amount.toLocaleString()}
                        </p>
                      </div>
                      <Badge status={invoice.status} />
                    </div>
                  </Link>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
