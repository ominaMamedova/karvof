'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCategories } from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';

export default function SearchBar() {
  const { t, language } = useLanguage();
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const router = useRouter();

  useEffect(() => {
    getCategories(language).then(setCategories);
  }, [language]);

  const handleCategoryChange = (e) => {
    const val = e.target.value;
    setSelectedCategory(val);
    
    if (val === 'all') {
      router.push('/categories?categoryId=all');
    } else {
      router.push(`/categories?categoryId=${val}`);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (selectedCategory !== 'all') params.set('categoryId', selectedCategory);
    
    router.push(`/search?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex items-center bg-[#F9F9F9] rounded-2xl border border-[#E4E9EE] focus-within:border-[#3D5BF6] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#3D5BF6]/5 transition-all duration-300 overflow-hidden group">
      {/* Category Select */}
      <div className="relative shrink-0">
        <select
          value={selectedCategory}
          onChange={handleCategoryChange}
          className="appearance-none bg-transparent pl-4 sm:pl-5 pr-8 sm:pr-10 py-3 text-[12px] sm:text-[13px] font-black text-[#0B0F0E] focus:outline-none cursor-pointer max-w-[130px] sm:max-w-[180px] break-normal truncate transition-colors hover:text-[#3D5BF6]"
        >
          <option value="all">{t('categories')}</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <div className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#BCC5D4] group-focus-within:text-[#3D5BF6] transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        {/* Subtle vertical divider */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 h-6 w-px bg-[#E4E9EE] group-focus-within:bg-[#3D5BF6]/20 transition-colors" />
      </div>

      {/* Search Input */}
      <div className="flex-1 relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="w-full px-6 py-3 pr-14 bg-transparent focus:outline-none text-[13px] font-bold text-[#0B0F0E] placeholder:text-[#BCC5D4] placeholder:font-medium"
        />
        <button
          type="submit"
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-[#3D5BF6] text-white rounded-xl shadow-lg shadow-blue-500/20 hover:bg-[#2e47c7] transition-all active:scale-95 flex items-center justify-center"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
      </div>
    </form>
  );
}
