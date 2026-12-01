import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/hooks/useAuth';

export const metadata: Metadata = {
  title: 'إعمار المصريين | التسويق العقاري الفاخر والوحدات السكنية والتجارية',
  description:
    'إعمار المصريين للتسويق العقاري — نساعدك تختار العقار المناسب لحياتك واستثمارك، من خلال مجموعة مميزة من الوحدات السكنية والتجارية والإدارية.',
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
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans bg-[#F9F7F2] text-[#071022]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
