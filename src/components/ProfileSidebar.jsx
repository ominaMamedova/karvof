'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';

export default function ProfileSidebar({ onNavigate }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { logout, user } = useAuth();
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const isSeller = user?.role === 'seller';

  const clientLinks = [
    {
      href: '/profile/orders',
      label: t('profileOrders'),
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.35 5.4A2 2 0 007.5 21h9a2 2 0 001.95-1.6L17 13M9 17h6" />
        </svg>
      )
    },
    {
      href: '/profile/addresses',
      label: t('profileAddressLabel'),
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      )
    },
    {
      href: '/profile/info',
      label: t('profileInfo'),
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      )
    },
    {
      href: '/profile/password',
      label: t('profilePassword'),
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      )
    }
  ];

  const iconDashboard = (
    <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  );
  const iconApi = (
    <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  );

  /** Sotuvchi bo‘limlari — keyin xaridor bilan bir xil `Ma'lumotlarim` + `Parol` qo‘shiladi */
  const sellerOnlyLinks = [
    { href: '/profile', label: t('sellerDashboard') || 'Dashboard', icon: iconDashboard },
    { href: '/profile/market', label: t('sellerMarket') || 'Market', icon: clientLinks[0].icon },
    { href: '/profile/stream', label: t('sellerStream') || "Oqim", icon: clientLinks[1].icon },
    { href: '/profile/statistics', label: t('sellerStatistics') || 'Statistika', icon: clientLinks[2].icon },
    { href: '/profile/payments', label: t('sellerPayments') || "To'lovlar", icon: clientLinks[0].icon },
    { href: '/profile/requests', label: t('sellerRequests') || "So'rovlar", icon: clientLinks[1].icon },
    { href: '/profile/contest', label: t('sellerContest') || 'Konkurs', icon: clientLinks[2].icon },
    { href: '/profile/target-api', label: t('sellerTargetApi') || 'Target uchun API', icon: iconApi },
  ];

  const buyerAccountLinks = [clientLinks[2], clientLinks[3]];
  const links = isSeller ? [...sellerOnlyLinks, ...buyerAccountLinks] : clientLinks;

  return (
    <aside className="w-full lg:w-[236px] shrink-0">
      <nav className="w-full overflow-hidden bg-white rounded-[12px] border border-[#E4E9EE] p-3 lg:sticky lg:top-20">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg mb-1 last:mb-0 transition-colors text-sm ${
                isActive
                  ? 'bg-[#F3F7FF] text-[#3D5BF6] font-semibold'
                  : 'text-[#818B9C] hover:bg-[#F8FAFD] hover:text-[#0B0F0E] font-medium'
              }`}
            >
              <div className={isActive ? 'text-[#3D5BF6]' : 'text-[#B7C0CF]'}>
                {link.icon}
              </div>
              {link.label}
            </Link>
          );
        })}
        <div className="h-px bg-[#E4E9EE] my-2 mx-1" />
        <button
          onClick={() => setIsLogoutConfirmOpen(true)}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#818B9C] hover:bg-[#FFF4F4] hover:text-[#E04124] transition-colors text-sm font-medium"
        >
          <div className="text-[#BCC5D4] group-hover:text-[#E04124]">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </div>
          {t('profileLogout')}
        </button>
      </nav>

      {isLogoutConfirmOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setIsLogoutConfirmOpen(false)} />
          <div className="relative w-full max-w-sm bg-white rounded-xl border border-[#E4E9EE] shadow-xl p-4">
            <button
              onClick={() => setIsLogoutConfirmOpen(false)}
              className="absolute top-3 right-3 text-[#BCC5D4] hover:text-[#818B9C]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <p className="text-sm font-semibold text-[#0B0F0E] mb-4">{t('logoutConfirmText')}</p>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={logout}
                className="px-4 h-9 rounded-md bg-[#F3F4F6] text-[#313736] text-sm font-semibold"
              >
                {t('logout')}
              </button>
              <button
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="px-4 h-9 rounded-md bg-[#3D5BF6] text-white text-sm font-semibold"
              >
                {t('cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
