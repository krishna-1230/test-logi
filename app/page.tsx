'use client';

import Link from 'next/link';
import {
  Truck,
  Package,
  Globe,
  Shield,
  Clock,
  CheckCircle,
  ArrowRight,
  Ship,
  Plane,
  Train,
} from 'lucide-react';
import { Button } from '@/components/ui';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <header className="bg-white border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[var(--primary)] rounded-lg flex items-center justify-center">
                <Truck className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-[var(--foreground)]">LogiShip</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link href="/signup">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-[var(--foreground)] mb-6">
              Professional Logistics Management for Global Shipping
            </h1>
            <p className="text-lg text-[var(--secondary)] mb-8">
              Streamline your shipments, manage invoices, and track cargo across the globe with our comprehensive logistics platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/signup">
                <Button size="lg">
                  Start Shipping Today
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" size="lg">
                  View Dashboard
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
            {[
              { value: '10K+', label: 'Shipments Delivered' },
              { value: '150+', label: 'Countries Served' },
              { value: '99.9%', label: 'On-Time Delivery' },
              { value: '24/7', label: 'Support Available' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-[var(--primary)]">{stat.value}</div>
                <div className="text-sm text-[var(--secondary)] mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shipping Modes */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center text-[var(--foreground)] mb-12">
            Multiple Shipping Options
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { icon: Ship, mode: 'Sea Freight', desc: 'Cost-effective for large shipments' },
              { icon: Plane, mode: 'Air Freight', desc: 'Fast delivery worldwide' },
              { icon: Truck, mode: 'Land Transport', desc: 'Door-to-door delivery' },
              { icon: Train, mode: 'Rail Freight', desc: 'Eco-friendly option' },
            ].map((item) => (
              <div key={item.mode} className="text-center p-6 rounded-xl hover:bg-[var(--background)] transition-colors">
                <div className="w-16 h-16 bg-[var(--primary)]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-8 h-8 text-[var(--primary)]" />
                </div>
                <h3 className="font-semibold text-[var(--foreground)] mb-2">{item.mode}</h3>
                <p className="text-sm text-[var(--secondary)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-[var(--foreground)] mb-12">
            Everything You Need for Logistics Management
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Package,
                title: 'Shipment Management',
                desc: 'Create, track, and manage shipments with ease. Get real-time status updates.',
              },
              {
                icon: Shield,
                title: 'Insurance Coverage',
                desc: 'Protect your cargo with comprehensive insurance options for peace of mind.',
              },
              {
                icon: Globe,
                title: 'Global Network',
                desc: 'Ship to over 150 countries with our extensive logistics network.',
              },
              {
                icon: Clock,
                title: 'Quick Processing',
                desc: 'Fast approval process with automated invoice generation and documentation.',
              },
              {
                icon: CheckCircle,
                title: 'Bill of Lading',
                desc: 'Automatic Bill of Lading generation upon payment confirmation.',
              },
              {
                icon: Truck,
                title: 'Door-to-Door',
                desc: 'Complete logistics solution from pickup to final delivery.',
              },
            ].map((feature) => (
              <div key={feature.title} className="card p-6">
                <div className="w-12 h-12 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-[var(--primary)]" />
                </div>
                <h3 className="font-semibold text-[var(--foreground)] mb-2">{feature.title}</h3>
                <p className="text-sm text-[var(--secondary)]">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-[var(--primary)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            Ready to Ship with Confidence?
          </h2>
          <p className="text-white/80 mb-8">
            Join thousands of businesses that trust LogiShip for their logistics needs.
          </p>
          <Link href="/signup">
            <Button variant="secondary" size="lg">
              Create Free Account
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-[var(--border)] py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[var(--primary)] rounded-lg flex items-center justify-center">
                <Truck className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-[var(--foreground)]">LogiShip</span>
            </div>
            <div className="flex gap-6 text-sm text-[var(--secondary)]">
              <Link href="/admin/login" className="hover:text-[var(--primary)]">Admin Portal</Link>
              <a href="#" className="hover:text-[var(--primary)]">Terms of Service</a>
              <a href="#" className="hover:text-[var(--primary)]">Privacy Policy</a>
            </div>
            <p className="text-sm text-[var(--muted)]">
              © 2025 LogiShip. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
