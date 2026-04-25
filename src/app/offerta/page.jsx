import { cookies } from 'next/headers';
import { getTranslation } from '@/lib/translations';

export default async function OffertaPage() {
  const cookieStore = await cookies();
  const lang = cookieStore.get('karvo_lang')?.value || 'uz';
  const t = (key) => getTranslation(lang, key);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-[#0B0F0E] mb-8">{t('offertaMainTitle')}</h1>
      <div className="prose prose-lg max-w-none space-y-6">
        <section>
          <h2 className="text-2xl font-semibold text-[#0B0F0E] mb-4">{t('offertaS1')}</h2>
          <p className="text-[#313736] mb-4">
            {t('offertaS1Desc')}
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-[#0B0F0E] mb-4">{t('offertaS2')}</h2>
          <p className="text-[#313736] mb-4">
            {t('offertaS2Desc')}
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-[#0B0F0E] mb-4">{t('offertaS3')}</h2>
          <p className="text-[#313736] mb-4">
            {t('offertaS3Desc')}
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-[#0B0F0E] mb-4">{t('offertaS4')}</h2>
          <p className="text-[#313736] mb-4">
            {t('offertaS4Desc')}
          </p>
        </section>
      </div>
    </div>
  );
}
