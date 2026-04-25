import { cookies } from 'next/headers';
import { getTranslation } from '@/lib/translations';

export default async function FAQPage() {
  const cookieStore = await cookies();
  const lang = cookieStore.get('karvo_lang')?.value || 'uz';
  const t = (key) => getTranslation(lang, key);

  const faqs = [
    { question: t('faqQ1'), answer: t('faqA1') },
    { question: t('faqQ2'), answer: t('faqA2') },
    { question: t('faqQ3'), answer: t('faqA3') },
    { question: t('faqQ4'), answer: t('faqA4') },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-[#0B0F0E] mb-8">{t('faqTitle')}</h1>
      <div className="space-y-6">
        {faqs.map((faq, i) => (
          <div key={i} className="bg-white rounded-xl border border-[#E4E9EE] p-6">
            <h2 className="text-lg font-semibold text-[#0B0F0E] mb-2">{faq.question}</h2>
            <p className="text-[#313736]">{faq.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
