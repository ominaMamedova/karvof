'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

/** URL: ?ref= yoki ?referralLinkId= — checkoutda sotuvchiga yuboriladi */
export const REFERRAL_LINK_STORAGE_KEY = 'karvo_referral_link_id';

export default function ReferralCapture() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const raw =
      searchParams.get('ref') ||
      searchParams.get('referralLinkId') ||
      searchParams.get('referralId') ||
      searchParams.get('r');
    if (!raw || !String(raw).trim()) return;
    try {
      localStorage.setItem(REFERRAL_LINK_STORAGE_KEY, String(raw).trim());
    } catch {
      /* ignore */
    }
  }, [searchParams]);

  return null;
}
