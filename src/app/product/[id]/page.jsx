import { getProduct, getProducts } from '@/lib/api';
import { getTranslation } from '@/lib/translations';
import Link from 'next/link';
import { cookies } from 'next/headers';
import ProductCard from '@/components/ProductCard';
import ProductDetailClient from '@/components/ProductDetailClient';

export default async function ProductPage({
  params,
}) {
  const { id } = await params;
  
  const cookieStore = await cookies();
  const lang = cookieStore.get('karvo_lang')?.value || 'uz';
  const t = (key) => getTranslation(lang, key);
  
  const product = await getProduct(id, lang);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-2xl font-black text-[#0B0F0E] mb-2">{t('notFound')}</h2>
        <p className="text-[#818B9C] mb-8">{t('notFoundDesc')}</p>
        <Link href="/" className="inline-flex items-center px-8 py-3 bg-[#3D5BF6] text-white font-bold rounded-xl hover:bg-[#2e47c7] transition-all">
          {t('backToHome')}
        </Link>
      </div>
    );
  }

  // Fetch similar products based on category
  const similarProductsData = await getProducts({ 
    category_id: product.categoryId || product.category_id, 
    limit: 4 
  }, lang);
  const similarProducts = similarProductsData?.data?.filter(p => String(p.id) !== String(id)) || [];

  return (
    <div className="max-w-7xl mx-auto max-md:max-w-[327px] px-0 md:px-4 py-3 md:py-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-[11px] md:text-sm font-medium text-[#818B9C] mb-3 md:mb-8 overflow-x-auto whitespace-nowrap pb-1 md:pb-0">
        <Link href="/" className="hover:text-[#3D5BF6] transition-colors">{t('home')}</Link>
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <Link href="/categories" className="hover:text-[#3D5BF6] transition-colors">{t('categories')}</Link>
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-[#3D5BF6] line-clamp-1">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />

      {/* Description Section Below Image/Info */}
      <div className="mb-10 md:mb-20">
        <div className="border-b border-[#E4E9EE] mb-4 md:mb-8">
          <div className="flex gap-5 md:gap-8 text-[11px] md:text-sm">
            <div className="pb-2.5 md:pb-4 border-b-2 border-[#3D5BF6] text-[#3D5BF6] font-semibold md:font-black">
              {t('detailedInfo')}
            </div>
            <div className="pb-2.5 md:pb-4 text-[#818B9C] font-medium">
              Foydalanish qo'llanmasi
            </div>
          </div>
        </div>

        <div className="max-w-4xl">
          <h2 className="text-[24px] md:text-2xl font-black text-[#0B0F0E] mb-3 md:mb-6 leading-tight">{product.name}</h2>
          <div 
            className="prose prose-sm md:prose-lg max-w-none text-[#818B9C] font-medium leading-relaxed"
            dangerouslySetInnerHTML={{ __html: product.description }}
          />
        </div>
      </div>

      {/* Similar Products Section */}
      <div className="mt-10 md:mt-20">
        <h2 className="text-[24px] md:text-3xl font-black text-[#0B0F0E] mb-4 md:mb-10">{t('newProducts')}</h2>
        {similarProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-8">
            {similarProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="py-12 px-6 bg-[#F9F9F9] rounded-3xl border border-dashed border-[#E4E9EE] text-center">
            <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0a2 2 0 01-2 2H6a2 2 0 01-2-2m16 0l-8 4-8-4" />
            </svg>
            <p className="text-[#818B9C] font-bold">{t('noSimilarProducts')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
