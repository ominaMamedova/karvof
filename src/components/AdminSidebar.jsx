'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const adminNav = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/products', label: 'Maxsulotlar' },
  { href: '/admin/orders', label: 'Buyurtmalar' },
  { href: '/admin/clients', label: 'Mijozlar' },
  { href: '/admin/sellers', label: 'Sotuvchilar' },
  { href: '/admin/transfers', label: "O'tkazmalar" },
  { href: '/admin/competitions', label: 'Konkurslar' },
  { href: '/admin/banners', label: 'Bannerlar' },
  { href: '/admin/news', label: 'Yangiliklar' },
  { href: '/admin/categories', label: 'Kategoriyalar' },
  { href: '/admin/settings', label: 'Boshqaruv' },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 bg-white border-r border-[#E4E9EE] hidden lg:block">
      <div className="sticky top-0 p-4">
        <Link href="/admin" className="text-xl font-bold text-[#1E4C2F] block mb-6">
          KARVO Admin
        </Link>
        <nav className="space-y-1">
          {adminNav.map(({ href, label }) => {
            const isActive = pathname === href || (href !== '/admin' && pathname?.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`block px-4 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-[#1E4C2F]/10 text-[#1E4C2F]' : 'text-[#313736] hover:bg-[#1E4C2F]/5 hover:text-[#1E4C2F]'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-8 pt-8 border-t border-[#E4E9EE]">
          <p className="text-xs text-[#818B9C] mb-1">Admin</p>
          <p className="text-sm font-medium text-[#0B0F0E]">admin@karvo.uz</p>
        </div>
      </div>
    </aside>
  );
}
