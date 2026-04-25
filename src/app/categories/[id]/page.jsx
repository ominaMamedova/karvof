import { getProducts, getCategories } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import PriceFilter from '@/components/PriceFilter';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { getTranslation } from '@/lib/translations';

export default async function CategoryPage({
  params,
  searchParams,
}) {
  const { id } = await params;
  const { page = '1', search, minPrice, maxPrice } = await searchParams;
  const categoryId = id;
  
  const cookieStore = await cookies();
  const lang = cookieStore.get('karvo_lang')?.value || 'uz';
  const t = (key) => getTranslation(lang, key);

  const [productsData, categories] = await Promise.all([
    getProducts({ category_id: categoryId, page: parseInt(page, 10), search, minPrice, maxPrice }, lang),
    getCategories(lang),
  ]);

  const products = productsData?.data ?? [];
  const category = categories.find((c) => String(c.id) === String(categoryId));
  const totalCount = productsData?.total ?? products.length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm font-medium text-[#818B9C] mb-8 overflow-x-auto whitespace-nowrap pb-2 md:pb-0">
        <Link href="/" className="hover:text-[#3D5BF6] transition-colors">{t('home')}</Link>
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-[#3D5BF6]">{category?.name ?? t('categories')}</span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-72 shrink-0">
          <div className="sticky top-24 space-y-6">
            {/* Category Filter */}
            <div className="bg-white rounded-2xl border border-[#E4E9EE] p-6">
              <h3 className="text-base font-bold text-[#0B0F0E] mb-6">{t('categories')}</h3>
              <div className="space-y-4">
                {categories.slice(0, 6).map((cat) => (
                  <Link 
                    key={cat.id} 
                    href={`/categories/${cat.id}`}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="relative flex items-center justify-center">
                      <div className={`w-5 h-5 rounded border transition-all flex items-center justify-center ${cat.id === categoryId ? 'bg-[#3D5BF6] border-[#3D5BF6]' : 'border-[#E4E9EE]'}`}>
                        {cat.id === categoryId && (
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <span className={`text-sm font-medium transition-colors ${cat.id === categoryId ? 'text-[#0B0F0E]' : 'text-[#818B9C] group-hover:text-[#0B0F0E]'}`}>
                      {cat.name}
                    </span>
                  </Link>
                ))}
                <Link href="/categories" className="text-sm font-bold text-[#3D5BF6] hover:underline pt-2 block">
                  {t('more')}
                </Link>
              </div>
            </div>

            <PriceFilter basePath={`/categories/${categoryId}`} />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {/* Header & Sorting */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-black text-[#0B0F0E]">
                {t('resultsFor')} &quot;{category?.name ?? t('categories')}&quot;
              </h1>
              <p className="text-sm font-medium text-[#818B9C] mt-1">
                {totalCount} {t('foundProducts')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select className="appearance-none bg-white border border-[#E4E9EE] rounded-xl px-4 py-2.5 pr-10 text-sm font-bold text-[#0B0F0E] focus:outline-none focus:border-[#3D5BF6] cursor-pointer">
                <option>{t('newest')}</option>
                <option>{t('priceLow')}</option>
                <option>{t('priceHigh')}</option>
              </select>
            </div>
          </div>

          {/* Products Grid */}
          {products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-4 md:gap-8">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-[#E4E9EE]">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 11-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#0B0F0E] mb-2">{t('notFound')}</h3>
              <p className="text-[#818B9C] mb-8">{t('noProductsInCategory')}</p>
              <Link href="/" className="inline-flex items-center px-8 py-3 bg-[#3D5BF6] text-white font-bold rounded-xl hover:bg-[#2e47c7] transition-all">
                {t('backToHome')}
              </Link>
            </div>
          )}

          {/* Pagination Placeholder */}
          {products.length > 0 && (
            <div className="mt-16 flex items-center justify-center gap-2">
              <button className="w-10 h-10 rounded-xl border border-[#E4E9EE] flex items-center justify-center text-gray-400 hover:border-[#3D5BF6] hover:text-[#3D5BF6] transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button className="w-10 h-10 rounded-xl bg-[#3D5BF6] text-white font-bold text-sm">1</button>
              <button className="w-10 h-10 rounded-xl border border-[#E4E9EE] flex items-center justify-center text-sm font-bold text-[#818B9C] hover:border-[#3D5BF6] hover:text-[#3D5BF6] transition-all">2</button>
              <span className="px-2 text-[#818B9C]">...</span>
              <button className="w-10 h-10 rounded-xl border border-[#E4E9EE] flex items-center justify-center text-sm font-bold text-[#818B9C] hover:border-[#3D5BF6] hover:text-[#3D5BF6] transition-all">274</button>
              <button className="w-10 h-10 rounded-xl border border-[#E4E9EE] flex items-center justify-center text-gray-400 hover:border-[#3D5BF6] hover:text-[#3D5BF6] transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
