'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { getProducts } from '@/lib/api';
import ProductCard from '@/components/ProductCard';

export default function CartPage() {
  const router = useRouter();
  const { cartItems, updateQuantity, removeFromCart, cartTotal } = useCart();
  const { t, language } = useLanguage();
  const { isLoggedIn, isLoading, openAuthModal } = useAuth();
  const [similarProducts, setSimilarProducts] = useState([]);

  useEffect(() => {
    // Fetch similar products to show at the bottom
    getProducts({ is_popular: true, limit: 4 }, language).then(data => {
      if (data && data.data) {
        setSimilarProducts(data.data.slice(0, 4));
      }
    });
  }, [language]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:py-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm font-medium text-[#818B9C] mb-8">
        <Link href="/" className="hover:text-[#3D5BF6] transition-colors">{t('home')}</Link>
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-[#3D5BF6]">{t('cart')}</span>
      </nav>

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-[#0B0F0E] tracking-tight">{t('cart')}</h1>
        <span className="text-sm font-bold text-[#818B9C] bg-gray-100 px-3 py-1 rounded-lg">
          {cartItems.length} {t('foundProducts')}
        </span>
      </div>

      {!isLoading && !isLoggedIn ? (
        <div className="text-center py-20 bg-white rounded-[32px] border-2 border-dashed border-[#E4E9EE]">
          <div className="w-24 h-24 bg-[#F9F9F9] rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
            <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 11c1.657 0 3-1.79 3-4s-1.343-4-3-4-3 1.79-3 4 1.343 4 3 4zm0 2c-2.67 0-8 1.34-8 4v3h16v-3c0-2.66-5.33-4-8-4z" />
            </svg>
          </div>
          <h2 className="text-2xl font-black text-[#0B0F0E] mb-2">{t('cartLoginTitle')}</h2>
          <p className="text-[#818B9C] mb-8 max-w-sm mx-auto font-medium">{t('cartLoginDesc')}</p>
          <button
            type="button"
            onClick={() => openAuthModal()}
            className="inline-flex items-center px-10 py-4 bg-[#3D5BF6] text-white font-black rounded-2xl hover:bg-[#2e47c7] transition-all shadow-xl shadow-blue-500/20 active:scale-95"
          >
            {t('login')}
          </button>
        </div>
      ) : cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-[32px] border-2 border-dashed border-[#E4E9EE]">
          <div className="w-24 h-24 bg-[#F9F9F9] rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
            <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 11-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h2 className="text-2xl font-black text-[#0B0F0E] mb-2">{t('cart')} {t('cartEmpty')}</h2>
          <p className="text-[#818B9C] mb-8 max-w-sm mx-auto font-medium">{t('cartEmptyDesc')}</p>
          <Link
            href="/"
            className="inline-flex items-center px-10 py-4 bg-[#3D5BF6] text-white font-black rounded-2xl hover:bg-[#2e47c7] transition-all shadow-xl shadow-blue-500/20 active:scale-95"
          >
            {t('buyNow')}
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-12">
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Cart Items List */}
            <div className="flex-1">
              <div className="bg-white rounded-[32px] border border-[#E4E9EE] overflow-hidden shadow-sm">
                {cartItems.map((item, index) => (
                  <div
                    key={item.id}
                    className={`flex flex-col sm:flex-row items-center gap-6 p-6 transition-colors group ${
                      index !== cartItems.length - 1 ? 'border-b border-[#E4E9EE]' : ''
                    }`}
                  >
                    <div className="w-full sm:w-24 h-24 bg-[#F9F9F9] rounded-[20px] overflow-hidden shrink-0">
                      <img src={item.image || '/placeholder.png'} alt={item.name} className="w-full h-full object-contain p-2" />
                    </div>
                    <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center justify-between w-full">
                      <div>
                        <h3 className="font-bold text-[#0B0F0E] text-lg lg:text-xl group-hover:text-[#3D5BF6] transition-colors">{item.name}</h3>
                        <p className="text-[#3D5BF6] font-black text-xl mt-1">{formatPrice(item.price)} {t('currency')}</p>
                      </div>
                      <div className="flex items-center gap-6 mt-4 sm:mt-0 shrink-0">
                        <div className="flex items-center gap-4 bg-white rounded-xl p-1 border border-[#E4E9EE] shadow-sm">
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-50 text-[#818B9C] hover:text-[#0B0F0E] transition-all"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" /></svg>
                          </button>
                          <span className="text-sm font-black w-4 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#3D5BF6] hover:text-white text-[#818B9C] transition-all"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
                          </button>
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="w-10 h-10 flex items-center justify-center text-[#BCC5D4] hover:text-[#E04124] hover:bg-red-50 rounded-xl transition-all"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="w-full lg:w-96 shrink-0">
              <div className="p-8 bg-white rounded-[32px] border border-[#E4E9EE] sticky top-24 shadow-sm">
                <h3 className="text-xl font-black text-[#0B0F0E] mb-6">{t('cartSummaryTitle')}</h3>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-[#818B9C]">{t('cartSubtotal')}</span>
                    <span className="text-[#0B0F0E] font-bold">{formatPrice(cartTotal)} {t('currency')}</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-[#818B9C]">{t('cartShipping')}</span>
                    <span className="text-[#0B0F0E] font-bold">30 000 {t('currency')}</span>
                  </div>
                </div>
                <div className="h-px bg-[#E4E9EE] mb-6"></div>
                <div className="flex justify-between items-end mb-8">
                  <span className="text-sm font-bold text-[#0B0F0E]">{t('cartTotalAmountLabel')}</span>
                  <span className="text-2xl font-black text-[#3D5BF6]">{formatPrice(cartTotal + 30000)} {t('currency')}</span>
                </div>
                <button
                  onClick={() => router.push('/checkout')}
                  className="w-full py-4 bg-[#3D5BF6] text-white font-black rounded-2xl hover:bg-[#2e47c7] transition-all shadow-xl shadow-blue-500/20 active:scale-95"
                >
                  {t('continueBtn')}
                </button>
              </div>
            </div>
          </div>

          {/* Similar Products */}
          {similarProducts.length > 0 && (
            <div className="mt-8">
              <h2 className="text-2xl md:text-3xl font-black text-[#0B0F0E] tracking-tight mb-8">
                {t('similarProducts')}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {similarProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
