import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/hooks/useAuth';

export const metadata: Metadata = {
  title: 'عمار المصريين للتسويق العقاري | بيع وشراء وتأجير وتسويق العقارات',
  description:
    'شركة عمار المصريين للتسويق العقاري — شريكك الموثوق لبيع وشراء وتأجير الشقق السكنية والمحلات التجارية والأراضي والمكاتب الإدارية والوحدات الاستثمارية.',
  icons: {
    icon: '/assets/image/Elmasryeen.jpeg',
    shortcut: '/assets/image/Elmasryeen.jpeg',
    apple: '/assets/image/Elmasryeen.jpeg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans bg-[#F8F9FB] text-[#0F1D3A]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
