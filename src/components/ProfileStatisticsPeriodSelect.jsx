'use client';

import { useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';

const PERIOD_VALUES = ['day', 'week', 'month', 'year'];

/** To'lovlar: haftalik yo'q — default oylik */
const PAYMENTS_PERIOD_VALUES = ['day', 'month', 'year'];

const PERIOD_PATHS = ['/profile/statistics', '/profile/payments'];

export default function ProfileStatisticsPeriodSelect() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const isPayments = pathname === '/profile/payments';
  const raw = searchParams.get('period');

  useEffect(() => {
    if (pathname !== '/profile/payments' || raw !== 'week') return;
    const params = new URLSearchParams(searchParams.toString());
    params.set('period', 'month');
    params.delete('page');
    router.replace(`${pathname}?${params.toString()}`);
  }, [pathname, raw, router, searchParams]);

  if (!PERIOD_PATHS.includes(pathname)) return null;

  const allowed = isPayments ? PAYMENTS_PERIOD_VALUES : PERIOD_VALUES;
  const period = allowed.includes(raw) ? raw : isPayments ? 'month' : 'week';

  return (
    <div className="relative w-full max-w-[118px] shrink-0 lg:shrink-0">
      <select
        value={period}
        aria-label={t('statsPeriodLabel')}
        onChange={(e) => {
          const next = e.target.value;
          const params = new URLSearchParams(searchParams.toString());
          params.set('period', next);
          params.delete('page');
          router.push(`${pathname}?${params.toString()}`);
        }}
        className="h-9 w-full cursor-pointer appearance-none rounded-xl border border-[#E4E9EE] bg-white pl-3 pr-8 text-[12px] font-bold text-[#0B0F0E] shadow-[0_1px_2px_rgba(15,23,42,0.06)] outline-none transition hover:border-[#3D5BF6] focus:border-[#3D5BF6] focus:ring-2 focus:ring-[#3D5BF6]/15"
      >
        <option value="day">{t('statsPeriodDay')}</option>
        {!isPayments ? <option value="week">{t('statsPeriodWeek')}</option> : null}
        <option value="month">{t('statsPeriodMonth')}</option>
        <option value="year">{t('statsPeriodYear')}</option>
      </select>
      <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#818B9C]">
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}
