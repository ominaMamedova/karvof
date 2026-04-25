'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatPrice, PLACEHOLDER_IMG } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';

export default function ProductCard({ product, badge }) {
  const router = useRouter();
  const { language } = useLanguage();
  // Extract data from real API or mock data
  const title = product.translations?.find(t => t.lang === language)?.title || 
                product.translations?.find(t => t.lang === 'uz')?.title || 
                product.translations?.[0]?.title || product.name || t('productFallback');
  const imageUrl = product.images?.[0]?.url || product.image || PLACEHOLDER_IMG;
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const { isLoggedIn, openAuthModal } = useAuth();

  return (
    <div className="group bg-white rounded-[12px] md:rounded-[24px] border border-[#E4E9EE] overflow-hidden hover:shadow-[0_20px_40px_rgba(61,91,246,0.08)] hover:border-[#3D5BF6]/30 transition-all duration-500 relative flex flex-col h-full">
      {/* Badges (New, Popular, etc.) */}
      {badge && (
        <div className="absolute top-2 left-2 md:top-4 md:left-4 z-10">
          <span className={`px-2 py-1 md:px-3 md:py-1.5 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-wider shadow-sm border ${
            badge === 'new' 
              ? 'bg-[#3D5BF6] text-white border-[#3D5BF6]' 
              : 'bg-white text-[#3D5BF6] border-[#3D5BF6]/20'
          }`}>
              {badge === 'new' ? t('badgeNew') : t('badgePopular')}
          </span>
        </div>
      )}

      {/* Quick Add to Cart Button */}
      <button 
        onClick={(e) => {
          e.preventDefault();
          if (!isLoggedIn) {
            openAuthModal(product);
          } else {
            addToCart(product);
            router.push('/cart');
          }
        }}
        className="absolute top-2 right-2 md:top-4 md:right-4 z-10 p-1.5 md:p-2.5 bg-white/90 backdrop-blur-md rounded-lg md:rounded-xl border border-[#E4E9EE] text-[#818B9C] hover:text-white hover:bg-[#3D5BF6] hover:border-[#3D5BF6] transition-all shadow-sm active:scale-90 group/btn"
      >
        <svg className="w-4 h-4 md:w-5 md:h-5 transition-transform group-hover/btn:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>

      <Link href={`/product/${product.id}`} className="flex flex-col h-full">
        {/* Image Container with subtle gradient */}
        <div className="aspect-square bg-[#F9F9F9] relative overflow-hidden flex items-center justify-center p-3 md:p-6 group-hover:bg-blue-50/30 transition-colors duration-500">
          <div className="absolute inset-0 bg-linear-to-b from-transparent to-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-700 ease-out"
            onError={(e) => {
              e.target.src = PLACEHOLDER_IMG;
            }}
          />
        </div>

        {/* Content */}
        <div className="p-2.5 md:p-5 flex flex-col flex-1 justify-between gap-2 md:gap-3">
          <div className="space-y-1">
            <h3 className="text-[11px] md:text-[14px] font-bold text-[#0B0F0E] line-clamp-2 leading-[1.35] md:leading-[1.4] group-hover:text-[#3D5BF6] transition-colors duration-300">
              {title}
            </h3>
            <p className="text-[9px] md:text-[11px] font-bold text-[#818B9C] uppercase tracking-wider">
              {t('karvoSelection')}
            </p>
          </div>

          <div className="flex items-center justify-between mt-auto pt-1.5 md:pt-2">
            <div className="flex flex-col">
              <span className="text-[13px] md:text-[18px] font-black text-[#3D5BF6] tracking-tight">
                {formatPrice(product.price)} {t('currency')}
              </span>
            </div>
            
            {/* Rating or Sales Badge */}
            <div className="flex items-center gap-1 bg-[#F9F9F9] px-1.5 py-0.5 md:px-2 md:py-1 rounded-md md:rounded-lg border border-[#E4E9EE]">
              <svg className="w-2.5 h-2.5 md:w-3 md:h-3 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="text-[9px] md:text-[10px] font-bold text-[#0B0F0E]">4.8</span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
