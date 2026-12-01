'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ShieldCheck, Loader2, Lock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { StaffRole } from '@/types/domain';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: StaffRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { loading, isAuthorized, profile, hasRole } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !isAuthorized) {
      const target = encodeURIComponent(pathname || '/dashboard');
      router.replace(`/accounting/login?redirect=${target}`);
    }
  }, [loading, isAuthorized, pathname, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1426] text-white flex flex-col items-center justify-center gap-4" dir="rtl">
        <div className="w-14 h-14 rounded-2xl bg-[#132242] border border-[#C5A059]/40 flex items-center justify-center">
          <Loader2 className="w-7 h-7 text-[#C5A059] animate-spin" />
        </div>
        <p className="text-sm font-bold text-slate-200">جاري التحقق من صلاحيات الدخول...</p>
      </div>
    );
  }

  if (!isAuthorized || !profile) {
    return (
      <div className="min-h-screen bg-[#0B1426] text-white flex flex-col items-center justify-center gap-3 p-6 text-center" dir="rtl">
        <Lock className="w-10 h-10 text-[#C5A059]" />
        <p className="text-sm font-bold">جاري التحويل إلى صفحة تسجيل الدخول الآمن...</p>
      </div>
    );
  }

  if (allowedRoles && !hasRole(allowedRoles)) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] text-[#0F1D3A] flex flex-col items-center justify-center p-6 text-center" dir="rtl">
        <div className="max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          <ShieldCheck className="w-12 h-12 text-rose-600 mx-auto mb-4" />
          <h2 className="text-xl font-black mb-2">غير مصرح بالوصول لهذه الصفحة</h2>
          <p className="text-sm text-slate-600 mb-6">
            صلاحية حسابك الحالية لا تسمح بالوصول إلى هذا القسم. تواصل مع إدارة المنظومة إذا كنت بحاجة إلى صلاحية إضافية.
          </p>
          <button
            onClick={() => router.replace('/dashboard')}
            className="px-6 py-2.5 rounded-xl bg-[#0F1D3A] text-white text-sm font-bold hover:bg-[#192D56] transition"
          >
            العودة إلى لوحة التحكم
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
