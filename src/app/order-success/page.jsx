import Link from 'next/link';
import { cookies } from 'next/headers';
import { getTranslation } from '@/lib/translations';

export default async function OrderSuccessPage() {
  const cookieStore = await cookies();
  const lang = cookieStore.get('karvo_lang')?.value || 'uz';
  const t = (key) => getTranslation(lang, key);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-6">
          <div className="w-16 h-16 bg-[#1D9E34]/10 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-[#1D9E34]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-[#0B0F0E] mb-4">
          {t('orderAcceptedTitle')}
        </h1>
        <p className="text-[#818B9C] mb-8">
          {t('orderAcceptedDesc')}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="px-6 py-3 bg-[#3D5BF6] text-white font-medium rounded-lg hover:bg-[#2e47c7] transition-colors"
          >
            {t('backToHome')}
          </Link>
          <Link
            href="/profile/orders"
            className="px-6 py-3 border border-[#E4E9EE] font-medium rounded-lg hover:bg-[#F9F9F9] transition-colors"
          >
            {t('viewOrder')}
          </Link>
        </div>
      </div>
    </div>
  );
}
