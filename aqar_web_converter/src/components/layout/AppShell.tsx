'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  LayoutDashboard,
  Calendar,
  ArrowLeftRight,
  Users,
  BarChart3,
  Briefcase,
  Globe,
  Menu,
  X,
  ShieldCheck,
  ChevronLeft,
  LogOut,
  UserCheck,
  Settings2,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

interface AppShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}

const NAVIGATION = [
  { name: 'لوحة التحكم الرئيسية', href: '/dashboard', icon: LayoutDashboard },
  { name: 'إدارة العقارات والوحدات', href: '/dashboard/properties', icon: Building2 },
  { name: 'الصفقات والعملاء', href: '/dashboard/deals', icon: Briefcase },
  { name: 'الأقساط والتحصيلات', href: '/dashboard/installments', icon: Calendar },
  { name: 'المحاسبة والحركات المالية', href: '/dashboard/transactions', icon: ArrowLeftRight },
  { name: 'حسابات الشريكين', href: '/dashboard/partners', icon: Users },
  { name: 'التقارير المالية', href: '/dashboard/reports', icon: BarChart3 },
  { name: 'إدارة الموقع والطلبات', href: '/dashboard/cms', icon: Settings2 },
];

export function AppShell({ title, subtitle, children, actions }: AppShellProps) {
  return (
    <ProtectedRoute>
      <AppShellInner title={title} subtitle={subtitle} actions={actions}>
        {children}
      </AppShellInner>
    </ProtectedRoute>
  );
}

function AppShellInner({ title, subtitle, children, actions }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    router.replace('/accounting/login');
  };

  const getRoleLabel = (role?: string) => {
    switch (role) {
      case 'admin':
        return { label: 'مدير النظام (Admin)', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
      case 'partner_1':
        return { label: 'الشريك الأول (Partner 1)', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
      case 'partner_2':
        return { label: 'الشريك الثاني (Partner 2)', cls: 'bg-sky-500/20 text-sky-300 border-sky-500/30' };
      default:
        return { label: 'عضو مصرح له', cls: 'bg-slate-700 text-slate-200 border-slate-600' };
    }
  };

  const roleBadge = getRoleLabel(profile?.role);

  return (
    <div className="min-h-screen bg-[#F1F4F9] text-[#0F1D3A] flex flex-col md:flex-row font-sans" dir="rtl">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col bg-[#0B1426] border-l border-white/10 p-5 shrink-0 sticky top-0 h-screen overflow-y-auto text-slate-100">
        <div className="flex items-center gap-3 pb-5 border-b border-white/10">
          <div className="w-11 h-11 rounded-xl overflow-hidden bg-white border border-[#C5A059]/60 flex items-center justify-center shadow shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/image/Elmasryeen.jpeg"
              alt="شعار إعمار المصريين"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-base font-black text-white leading-tight">إعمار المصريين</h2>
            <p className="text-[10px] text-[#C5A059] font-bold">نظام الإدارة والمحاسبة</p>
          </div>
        </div>

        <div className="my-3">
          <Link
            href="/"
            className="w-full p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-between transition text-xs font-bold text-slate-200"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#C5A059]" />
              <span>زيارة الموقع العام</span>
            </div>
            <ChevronLeft className="w-4 h-4 text-slate-400" />
          </Link>
        </div>

        {/* Active User Card */}
        <div className="mb-4 p-3 rounded-2xl bg-[#112040] border border-white/10 flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs font-black text-white truncate">{profile?.fullName}</p>
            <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full border mt-1 font-bold ${roleBadge.cls}`}>
              {roleBadge.label}
            </span>
          </div>
          <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0" />
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1">
          {NAVIGATION.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                  isActive
                    ? 'bg-[#C5A059] text-[#081020] shadow-md'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#081020]' : 'text-[#C5A059]'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Footer */}
        <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#C5A059]/20 text-[#C5A059] flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-white truncate">{profile?.email}</p>
              <p className="text-[9px] text-slate-400">جلسة Firebase مؤمّنة</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="تسجيل الخروج"
            className="p-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-200 border border-rose-500/30 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-18 border-b border-slate-200 bg-white/95 backdrop-blur-md px-5 sm:px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-slate-100 text-[#0F1D3A]"
              aria-label="القائمة"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div>
              <h1 className="text-base sm:text-xl font-black text-[#0F1D3A] leading-tight">{title}</h1>
              {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {actions}
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50 transition"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0B1426] text-white p-4 space-y-1.5 border-b border-white/10">
            {NAVIGATION.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 p-3 rounded-xl text-xs font-bold ${
                    isActive ? 'bg-[#C5A059] text-[#081020]' : 'text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

export default AppShell;
