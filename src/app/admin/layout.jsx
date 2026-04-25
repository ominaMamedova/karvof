'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AdminSidebar from '@/components/AdminSidebar';

export default function AdminLayout({
  children,
}) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex">
      <AdminSidebar />

      <div className="flex-1 min-w-0">
        <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-[#E4E9EE] px-4 py-3 flex items-center justify-between">
          <Link href="/admin" className="text-lg font-bold text-[#1E4C2F]">KARVO Admin</Link>
          <Link href="/" className="text-sm text-[#818B9C] hover:text-[#1E4C2F]">Saytga</Link>
        </header>

        <main className="p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
