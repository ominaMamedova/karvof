import { cookies } from 'next/headers';
import { getTranslation } from '@/lib/translations';

export default async function AboutPage() {
  const cookieStore = await cookies();
  const lang = cookieStore.get('karvo_lang')?.value || 'uz';
  const t = (key) => getTranslation(lang, key);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-[#0B0F0E] mb-8">{t('about')}</h1>
      <div className="prose prose-lg max-w-none">
        <p className="text-[#313736] mb-6">
          {t('aboutDesc1')}
        </p>
        <p className="text-[#313736] mb-6">
          {t('aboutDesc2')}
        </p>
        <h2 className="text-2xl font-semibold text-[#0B0F0E] mt-8 mb-4">{t('aboutGoal')}</h2>
        <p className="text-[#313736] mb-6">
          {t('aboutGoalDesc')}
        </p>
      </div>
    </div>
  );
}
