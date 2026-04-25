'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatPrice, PLACEHOLDER_IMG } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

export default function ProductDetailClient({ product }) {
  const router = useRouter();
  const { t } = useLanguage();
  const { addToCart } = useCart();
  const { isLoggedIn, openAuthModal } = useAuth();
  
  // Get all images (product.images is an array of objects {url: string})
  const images = product.images && product.images.length > 0 
    ? product.images.map(img => img.url)
    : [product.image || PLACEHOLDER_IMG];
    
  const [activeImage, setActiveImage] = useState(images[0]);

  const handleAddToCart = () => {
    if (!isLoggedIn) {
      openAuthModal(product);
    } else {
      addToCart(product);
      router.push('/cart');
    }
  };

  const handleBuyOneClick = () => {
    if (!isLoggedIn) {
      openAuthModal(product);
      return;
    }
    addToCart(product);
    router.push('/checkout');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-16 mb-8 md:mb-16">
      {/* Product Image Gallery */}
      <div className="lg:col-span-7">
        <div className="space-y-2 md:space-y-6">
          {/* Main Image */}
          <div className="aspect-square bg-[#F9F9F9] rounded-[8px] md:rounded-[32px] border border-[#E4E9EE] overflow-hidden group relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-contain p-3 md:p-12 transition-all duration-500"
            />
          </div>

          {/* Thumbnails - Below the image as requested */}
          {images.length > 0 && (
            <div className="flex flex-wrap gap-2 md:gap-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`w-10 h-10 md:w-24 md:h-24 rounded-lg md:rounded-2xl border transition-all overflow-hidden bg-white p-1.5 md:p-2 ${
                    activeImage === img ? 'border-[#3D5BF6]' : 'border-[#E4E9EE] hover:border-gray-300'
                  }`}
                >
                  <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="lg:col-span-5 space-y-4 md:space-y-8">
        <div className="space-y-1.5 md:space-y-4">
          <h1 className="text-[34px] md:text-3xl font-black text-[#0B0F0E] leading-[1.1]">{product.name}</h1>
          <div className="space-y-1">
            <div className="text-[26px] md:text-3xl font-black text-[#3D5BF6]">
              {formatPrice(product.price)} {t('currency')}
            </div>
            <div className="flex items-center gap-1.5 text-[12px] md:text-sm">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              <span className="text-[#818B9C] font-medium">
                {t('inStock')} <span className="text-gray-400">({product.stock || 9433} {t('available')})</span>
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          <div className="flex flex-col gap-2.5">
            <button
              onClick={handleBuyOneClick}
              className="w-full h-10 md:h-14 bg-[#3D5BF6] text-white text-[12px] md:text-base font-semibold rounded-lg md:rounded-2xl hover:bg-[#2e47c7] transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              {t('buyInOneClick')}
            </button>
            <button 
              onClick={handleAddToCart}
              className="w-full h-10 md:h-14 border border-[#3D5BF6] text-[#3D5BF6] text-[12px] md:text-base font-semibold rounded-lg md:rounded-2xl hover:bg-blue-50 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {t('addToCart')}
            </button>
          </div>
          
          {!isLoggedIn && (
            <div className="flex items-center gap-2 text-xs text-[#818B9C] font-medium">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {t('loginToAddToCart')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
