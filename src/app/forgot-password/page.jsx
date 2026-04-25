'use client';

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

export default function ForgotPasswordPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 bg-gray-50/50">
      <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-10 relative text-center">
        {/* Close Button (X) */}
        <Link href="/login" className="absolute top-6 right-6 text-gray-400 hover:text-gray-600">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </Link>

        <h1 className="text-2xl font-bold text-[#0B0F0E] mb-8 text-left">{t('forgotPasswordTitle')}</h1>

        <form className="space-y-8">
          <div className="text-left">
            <label className="block text-sm font-semibold text-[#0B0F0E] mb-2">
              {t('phoneNumber')}
            </label>
            <input
              type="tel"
              placeholder="+998 _ _ _ _ _ _ _ _ _"
              className="w-full px-4 py-3.5 rounded-xl border border-[#E4E9EE] bg-[#F9F9F9] focus:outline-none focus:ring-2 focus:ring-[#3D5BF6]/20 focus:border-[#3D5BF6] transition-all placeholder:text-gray-400"
            />
            <p className="mt-4 text-sm leading-relaxed text-[#818B9C]">
              {t('forgotPasswordDesc')}
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-[#3D5BF6] text-white font-bold rounded-xl hover:bg-[#2e47c7] transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98]"
          >
            {t('forgotPasswordTitle')}
          </button>
        </form>

        <p className="mt-10 text-center text-sm text-[#818B9C]">
          {t('haveAccount')}{' '}
          <Link href="/login" className="text-[#1D9E34] font-bold hover:underline">
            {t('login')}
          </Link>
        </p>
      </div>
    </div>
  );
}
