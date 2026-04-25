'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';

export default function MobileSearch({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const router = useRouter();
  const { t } = useLanguage();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-white md:hidden">
      <div className="flex items-center gap-2 p-4 border-b border-[#E4E9EE]">
        <button
          type="button"
          onClick={onClose}
          className="p-2 -m-2 text-[#313736]"
          aria-label={t('cancel')}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <form onSubmit={handleSubmit} className="flex-1 flex">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="flex-1 px-4 py-3 rounded-lg border border-[#E4E9EE] focus:outline-none focus:ring-2 focus:ring-[#3D5BF6]/30"
            autoFocus
          />
          <button type="submit" className="ml-2 px-4 py-3 bg-[#3D5BF6] text-white rounded-lg font-medium">
            {t('search').replace('...', '')}
          </button>
        </form>
      </div>
    </div>
  );
}
