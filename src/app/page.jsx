import Link from 'next/link';
import { cookies } from 'next/headers';
import { getCategories, getProducts, getBanners } from '@/lib/api';
import { getTranslation } from '@/lib/translations';
import ProductCard from '@/components/ProductCard';
import BannerSlider from '@/components/BannerSlider';

export default async function HomePage() {
  const cookieStore = await cookies();
  const lang = cookieStore.get('karvo_lang')?.value || 'uz';
  const t = (key) => getTranslation(lang, key);

  const [categories, productsData, banners] = await Promise.all([
    getCategories(lang),
    getProducts({ page: 1, limit: 20 }, lang),
    getBanners(lang),
  ]);

  const cats = categories.length > 0 ? categories.slice(0, 18) : [];
  const allProducts = productsData?.data ?? [];
  
  // Split products into New and Popular
  const newProducts = allProducts.slice(0, 8);
  const popularProducts = allProducts.slice(8, 16);

  return (
    <div className="max-w-7xl mx-auto max-md:max-w-[327px] px-0 md:px-4 py-3 md:py-10">
      {/* Hero Banner Section */}
      <section className="mb-6 md:mb-14">
        <BannerSlider banners={banners} />
      </section>

      {/* Categories Grid */}
      <section className="mb-7 md:mb-20">
        <div className="flex items-center justify-between mb-4 md:mb-10">
          <h2 className="text-[22px] md:text-3xl font-black text-[#0B0F0E]">{t('categories')}</h2>
          <Link href="/categories" className="text-xs md:text-sm font-bold text-[#3D5BF6] hover:underline flex items-center gap-1 group">
            {t('all')}
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </Link>
        </div>
        
        {cats.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 md:gap-6">
            {cats.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories?categoryId=${cat.id}`}
                className="group flex flex-col items-center p-2.5 md:p-6 rounded-xl md:rounded-[24px] bg-white border border-[#E4E9EE] hover:border-[#3D5BF6] hover:shadow-xl hover:shadow-blue-500/5 transition-all text-center min-h-[95px] md:min-h-0"
              >
                <div className="w-10 h-10 md:w-20 md:h-20 bg-[#F9F9F9] rounded-lg md:rounded-2xl mb-2 md:mb-4 flex items-center justify-center group-hover:bg-blue-50 transition-colors overflow-hidden p-2 md:p-3">
                  {cat.image ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={cat.image} alt={cat.name} className="w-full h-full object-contain" />
                  ) : (
                    <svg className="w-8 h-8 text-[#3D5BF6] opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16m-7 6h7" />
                    </svg>
                  )}
                </div>
                <span className="text-[10px] md:text-sm font-bold text-[#0B0F0E] group-hover:text-[#3D5BF6] transition-colors leading-tight line-clamp-2">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6 opacity-50">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-3xl bg-gray-100 animate-pulse"></div>
            ))}
          </div>
        )}
      </section>

      {/* New Products Section */}
      <section className="mb-7 md:mb-20">
        <div className="mb-4 md:mb-10">
          <h2 className="text-[22px] md:text-3xl font-black text-[#0B0F0E]">{t('newProducts')}</h2>
        </div>
        {newProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 md:gap-8">
            {newProducts.map((product) => (
              <ProductCard key={product.id} product={product} badge="new" />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-[#F9F9F9] rounded-[40px] border-2 border-dashed border-[#E4E9EE]">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <svg className="w-10 h-10 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h3 className="text-lg font-black text-[#0B0F0E] mb-2">{t('noNewProducts')}</h3>
            <p className="text-[#818B9C] text-sm font-medium">{t('soonNew')}</p>
          </div>
        )}
        {newProducts.length > 0 && (
          <div className="mt-4 md:mt-12 text-center">
            <Link href="/categories?categoryId=all" className="inline-flex items-center px-8 md:px-12 py-2.5 md:py-4 bg-white border border-[#E4E9EE] rounded-xl md:rounded-2xl text-[#3D5BF6] text-sm md:text-base font-black hover:border-[#3D5BF6] hover:shadow-xl hover:shadow-blue-500/5 transition-all active:scale-95">
              {t('more')}
            </Link>
          </div>
        )}
      </section>

      {/* Popular Products Section */}
      <section className="mb-7 md:mb-20">
        <div className="mb-4 md:mb-10">
          <h2 className="text-[22px] md:text-3xl font-black text-[#0B0F0E]">{t('popularProducts')}</h2>
        </div>
        {popularProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 md:gap-8">
            {popularProducts.map((product) => (
              <ProductCard key={product.id} product={product} badge="popular" />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-[#F9F9F9] rounded-[40px] border-2 border-dashed border-[#E4E9EE]">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <svg className="w-10 h-10 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
            <h3 className="text-lg font-black text-[#0B0F0E] mb-2">{t('noPopularProducts')}</h3>
            <p className="text-[#818B9C] text-sm font-medium">{t('soonPopular')}</p>
          </div>
        )}
        
        {popularProducts.length > 0 && (
          <div className="mt-4 md:mt-12 text-center">
            <Link href="/categories?categoryId=all" className="inline-flex items-center px-8 md:px-12 py-2.5 md:py-4 bg-white border border-[#E4E9EE] rounded-xl md:rounded-2xl text-[#3D5BF6] text-sm md:text-base font-black hover:border-[#3D5BF6] hover:shadow-xl hover:shadow-blue-500/5 transition-all active:scale-95">
              {t('more')}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
