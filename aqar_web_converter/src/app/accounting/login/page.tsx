'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Building2,
  Lock,
  Mail,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function AccountingLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0B1426] flex items-center justify-center text-white">
          <Loader2 className="w-6 h-6 animate-spin text-[#C5A059]" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}

function mapFirebaseAuthError(code?: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    case 'auth/invalid-email':
      return 'صيغة البريد الإلكتروني غير صالحة.';
    case 'auth/user-disabled':
      return 'تم تعطيل هذا الحساب. يرجى مراجعة الإدارة.';
    case 'auth/too-many-requests':
      return 'تم حظر المحاولات مؤقتًا لكثرة المحاولات الخاطئة. يرجى المحاولة لاحقًا.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت.';
    default:
      return 'تعذر تسجيل الدخول. يرجى التحقق من البيانات والمحاولة مرة أخرى.';
  }
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/dashboard';
  const { signIn, isAuthorized, loading: authLoading, error: authError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && isAuthorized) {
      router.replace(redirectPath);
    }
  }, [authLoading, isAuthorized, redirectPath, router]);

  useEffect(() => {
    if (authError) {
      setError(authError);
    }
  }, [authError]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await signIn(email, password);
      router.replace(redirectPath);
    } catch (err: unknown) {
      const firebaseErr = err as { code?: string; message?: string };
      if (firebaseErr?.code) {
        setError(mapFirebaseAuthError(firebaseErr.code));
      } else {
        setError(firebaseErr?.message || 'حدث خطأ أثناء تسجيل الدخول.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-[#081020] via-[#0F1D3A] to-[#0B152A] text-white flex flex-col justify-between font-sans"
      dir="rtl"
    >
      {/* Top Navbar */}
      <header className="p-6 flex items-center justify-between max-w-6xl mx-auto w-full">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-xl overflow-hidden bg-white border border-[#C5A059]/60 flex items-center justify-center shadow-lg shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/image/Elmasryeen.jpeg"
              alt="شعار إعمار المصريين"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <span className="text-lg font-black text-white block leading-tight">إعمار المصريين</span>
            <span className="text-[11px] font-semibold text-[#C5A059]">بوابة الإدارة والمحاسبة</span>
          </div>
        </Link>

        <Link
          href="/"
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 hover:text-white transition flex items-center gap-2"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للموقع العام</span>
        </Link>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#112040]/90 backdrop-blur-xl border border-[#C5A059]/25 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center mb-7">
            <div className="w-14 h-14 rounded-2xl bg-[#0B152A] border border-[#C5A059]/50 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <ShieldCheck className="w-7 h-7 text-[#C5A059]" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">تسجيل الدخول للإدارة والمحاسبة</h1>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              منطقة محمية ومخصصة للشركاء والإدارة المالية فقط عبر Firebase Authentication
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1.5">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="partner@amarelmasryeen.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0A1326] border border-white/15 focus:border-[#C5A059] rounded-2xl pr-10 pl-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1.5">كلمة المرور</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0A1326] border border-white/15 focus:border-[#C5A059] rounded-2xl pr-10 pl-11 py-3 text-sm text-white placeholder-slate-500 focus:outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3.5 top-3 text-slate-400 hover:text-[#C5A059] transition"
                  aria-label="إظهار أو إخفاء كلمة المرور"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-[#C5A059] hover:bg-[#D4B06A] text-[#0B1426] font-black text-sm flex items-center justify-center gap-2 shadow-lg transition disabled:opacity-50 mt-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري التحقق من الحساب والصلاحيات...</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>دخول آمن إلى لوحة التحكم</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/10 text-center">
            <p className="text-[11px] text-slate-400 leading-relaxed">
              التسجيل العام مغلق لحماية البيانات المالية. تُنشأ حسابات الشركاء والصلاحيات حصريًا من خلال إعداد النظام الآمن.
            </p>
          </div>
        </div>
      </main>

      <footer className="p-6 text-center text-[11px] text-slate-400">
        جميع الحقوق محفوظة لشركة إعمار المصريين للتسويق العقاري © {new Date().getFullYear()}
      </footer>
    </div>
  );
}
