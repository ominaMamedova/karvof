'use client';

import { useLanguage } from '@/context/LanguageContext';

export default function TopBar() {
  const { t } = useLanguage();
  
  return (
    <div className="bg-[#3D5BF6] py-2.5 px-4 hidden md:block">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-3">
        {/* The "K" logo requested by user */}
        <div className="w-6 h-6 bg-white rounded-lg flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
          <span className="text-[#3D5BF6] font-black text-sm">K</span>
        </div>
        <p className="text-white text-[13px] font-bold tracking-tight opacity-95">
          {t('fullSlogan')}
        </p>
      </div>
    </div>
  );
}
