'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

export default function Error({
  error,
  reset,
}) {
  const { t } = useLanguage();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-4 text-center">
      <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
        <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h2 className="text-2xl font-black text-[#0B0F0E] mb-2">{t('errorTitle')}</h2>
      <p className="text-[#818B9C] mb-8 max-w-md">{t('errorDesc')}</p>
      
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => reset()}
          className="px-8 py-3 bg-[#3D5BF6] text-white font-black rounded-xl hover:bg-[#2e47c7] transition-all active:scale-95"
        >
          {t('retryBtn')}
        </button>
        <Link
          href="/"
          className="px-8 py-3 border-2 border-[#E4E9EE] text-[#0B0F0E] font-black rounded-xl hover:bg-gray-50 transition-all active:scale-95"
        >
          {t('backToHome')}
        </Link>
      </div>
    </div>
  );
}
