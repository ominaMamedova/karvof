'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getSellerTransactionInfo } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

/** Figma: kartalar orasida 32px, ichkarida ~16px padding, och kulrang border */
export default function ProfilePaymentsSummaryCards({ className = '', itemClassName = '' }) {
  const pathname = usePathname();
  const { token, user } = useAuth();
  const { t } = useLanguage();
  const [info, setInfo] = useState(null);
  const isSeller = user?.role === 'seller';

  useEffect(() => {
    if (pathname !== '/profile/payments' || !token || !isSeller) return;
    let active = true;
    getSellerTransactionInfo(token).then((data) => {
      if (active) setInfo(data);
    });
    return () => {
      active = false;
    };
  }, [pathname, token, isSeller]);

  if (pathname !== '/profile/payments' || !isSeller) return null;

  const streamId = String(info?.streamId ?? info?.sellerId ?? user?.id ?? '—');
  const hold = Number(info?.holdAmount) || 0;
  const balance = Number(info?.balance) || 0;
  const paid = Number(info?.paidAmount) || 0;

  const items = [
    {
      key: 'id',
      label: t('sellerYourId'),
      value: streamId,
      mono: true,
    },
    {
      key: 'hold',
      label: t('sellerInProgress'),
      value: `${formatPrice(hold)} ${t('currency')}`,
      mono: false,
    },
    {
      key: 'bal',
      label: t('sellerBalance'),
      value: `${formatPrice(balance)} ${t('currency')}`,
      mono: false,
    },
    {
      key: 'paid',
      label: t('sellerTotalPaid'),
      value: `${formatPrice(paid)} ${t('currency')}`,
      mono: false,
    },
  ];

  return (
    <div
      className={`grid w-full grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-6 lg:inline-grid lg:w-auto lg:max-w-[min(100%,56rem)] lg:grid-cols-4 lg:gap-8 ${className}`.trim()}
      aria-label={t('sellerPayments')}
    >
      {items.map((item) => (
        <div
          key={item.key}
          className={`min-w-0 rounded-2xl border border-[#E4E9EE] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)] ${itemClassName}`.trim()}
        >
          <p className="text-[12px] font-medium leading-snug text-[#818B9C]">{item.label}</p>
          <p
            className={`mt-2 font-bold leading-tight text-[#0B0F0E] ${
              item.mono
                ? 'break-all font-mono text-[11px] leading-snug sm:text-xs'
                : 'text-[15px] tabular-nums sm:text-base'
            }`}
            title={item.mono ? streamId : undefined}
          >
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
