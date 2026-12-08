import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { Navbar } from '@/components/Navbar';

const inter = Inter({ subsets: ['latin', 'vietnamese'] });

export const metadata: Metadata = {
  title: 'ApplyNova — Chuyển đổi số quy trình tạo & quản lý hồ sơ ứng tuyển',
  description: 'Hệ thống ApplyNova (Nhóm 12): Chuyển đổi số quy trình tạo, nộp, sàng lọc và quản lý hồ sơ ứng tuyển trực tuyến.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className={inter.className}>
        <AuthProvider>
          <Navbar />
          <main className="min-h-[calc(100vh-3.5rem)]">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
