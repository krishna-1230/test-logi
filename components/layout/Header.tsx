'use client';

import { Bell, Menu, Search } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  title: string;
  subtitle?: string;
  onMenuClick?: () => void;
}

export default function Header({ title, subtitle, onMenuClick }: HeaderProps) {
  return (
    <header className="bg-white border-b border-[var(--border)] px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {onMenuClick && (
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-lg hover:bg-[var(--card-hover)] transition-colors"
            >
              <Menu className="w-5 h-5 text-[var(--secondary)]" />
            </button>
          )}
          <div>
            <h1 className="text-xl font-semibold text-[var(--foreground)]">{title}</h1>
            {subtitle && <p className="text-sm text-[var(--secondary)]">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="hidden md:flex items-center gap-2 bg-[var(--background)] rounded-lg px-3 py-2">
            <Search className="w-4 h-4 text-[var(--muted)]" />
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent border-none outline-none text-sm w-40 placeholder:text-[var(--muted)]"
            />
          </div>

          {/* Notifications */}
          <button className="relative p-2 rounded-lg hover:bg-[var(--card-hover)] transition-colors">
            <Bell className="w-5 h-5 text-[var(--secondary)]" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>
        </div>
      </div>
    </header>
  );
}
