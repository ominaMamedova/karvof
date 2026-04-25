'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import ProfileSidebar from '@/components/ProfileSidebar';
import ProfileStatisticsPeriodSelect from '@/components/ProfileStatisticsPeriodSelect';
import ProfilePaymentsSummaryCards from '@/components/ProfilePaymentsSummaryCards';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';

export default function ProfileLayout({ children }) {
  const { t } = useLanguage();
  const { isLoggedIn, isLoading, openAuthModal } = useAuth();
  const pathname = usePathname();

  const sectionLabelByPath = {
    '/profile': t('sellerDashboard'),
    '/profile/orders': t('profileOrders'),
    '/profile/addresses': t('profileAddressLabel'),
    '/profile/info': t('profileInfo'),
    '/profile/password': t('profilePassword'),
    '/profile/market': t('sellerMarket'),
    '/profile/stream': t('sellerStream'),
    '/profile/statistics': t('sellerStatistics'),
    '/profile/payments': t('sellerPayments'),
    '/profile/requests': t('sellerRequests'),
    '/profile/contest': t('sellerContest'),
    '/profile/target-api': t('sellerTargetApi'),
  };
  const currentSectionLabel = sectionLabelByPath[pathname] || '';
  const shouldShowPeriodSelect = pathname !== '/profile/payments' && pathname !== '/profile/statistics';

  if (!isLoading && !isLoggedIn) {
    return (
      <div className="max-w-[1200px] mx-auto px-3 md:px-4 py-10 bg-white">
        <div className="bg-white rounded-[16px] border border-[#E4E9EE] p-6 text-center">
          <h2 className="text-xl font-black text-[#0B0F0E] mb-2">{t('profile')}</h2>
          <p className="text-sm text-[#818B9C] mb-5">{t('profileLoginRequired')}</p>
          <button
            type="button"
            onClick={() => openAuthModal()}
            className="h-10 px-5 rounded-lg bg-[#3D5BF6] text-white text-sm font-semibold"
          >
            {t('login')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-3 md:px-4 py-4 md:py-7 bg-white">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
        <h1 className="min-w-0 shrink-0 text-[22px] md:text-2xl font-black leading-tight text-[#0B0F0E]">
          {t('profileTitle')}
        </h1>
        <div className="flex min-w-0 w-full flex-1 flex-col gap-4 lg:max-w-[min(100%,46rem)] lg:flex-row lg:flex-wrap lg:items-center lg:justify-end xl:max-w-none xl:gap-8">
          {shouldShowPeriodSelect && (
            <Suspense
              fallback={
                <div
                  className="h-9 w-full max-w-[118px] shrink-0 rounded-xl bg-[#F3F4F6]"
                  aria-hidden
                />
              }
            >
              <ProfileStatisticsPeriodSelect />
            </Suspense>
          )}
          <ProfilePaymentsSummaryCards className={pathname === '/profile/payments' ? 'hidden md:grid' : ''} />
        </div>
      </div>
      <nav className="flex items-center gap-2 text-[12px] font-medium text-[#818B9C] mt-2 mb-4 md:mb-5 overflow-x-auto whitespace-nowrap">
        <Link href="/" className="hover:text-[#3D5BF6] transition-colors text-[#3D5BF6]">{t('home')}</Link>
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-[#0B0F0E]">{t('profileTitle')}</span>
        {currentSectionLabel && (
          <>
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-[#3D5BF6]">{currentSectionLabel}</span>
          </>
        )}
      </nav>
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-5">
        <div className="hidden lg:block w-[236px] shrink-0">
          <ProfileSidebar />
        </div>

        <div className="flex-1 min-w-0">
          {children}
        </div>
      </div>
    </div>
  );
}
