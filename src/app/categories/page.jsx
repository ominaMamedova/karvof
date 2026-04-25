import { getProducts, getCategories } from '@/lib/api';
import { getTranslation } from '@/lib/translations';
import ProductCard from '@/components/ProductCard';
import PriceFilter from '@/components/PriceFilter';
import CatalogSortFilter from '@/components/CatalogSortFilter';
import Link from 'next/link';
import { cookies } from 'next/headers';

export default async function CategoriesPage({ searchParams }) {
  const { categoryId: selectedId, page = '1', search, minPrice, maxPrice } = await searchParams;
  
  const cookieStore = await cookies();
  const lang = cookieStore.get('karvo_lang')?.value || 'uz';
  const t = (key) => getTranslation(lang, key);

  const [categories, productsData] = await Promise.all([
    getCategories(lang),
    getProducts({ 
      category_id: selectedId === 'all' ? null : selectedId, 
      page: parseInt(page, 10), 
      search,
      minPrice,
      maxPrice
    }, lang)
  ]);

  const products = productsData?.data ?? [];
  const totalCount = productsData?.total ?? products.length;
  const currentPage = Number.parseInt(page, 10) > 0 ? Number.parseInt(page, 10) : 1;
  const pageSize =
    productsData?.limit ??
    productsData?.per_page ??
    productsData?.pageSize ??
    (products.length > 0 ? products.length : 20);
  const totalPages = Math.max(1, Math.ceil(totalCount / Math.max(1, pageSize)));
  const currentCategoryId = selectedId || 'all';
  const currentCategory = categories.find((c) => String(c.id) === String(currentCategoryId));
  const categoryLinks = [
    { href: '/categories?categoryId=all', label: t('all'), active: currentCategoryId === 'all' },
    ...categories.map((cat) => ({
      href: `/categories?categoryId=${cat.id}`,
      label: cat.name,
      active: currentCategoryId === String(cat.id),
    })),
  ];
  const makePageHref = (targetPage) => {
    const params = new URLSearchParams();
    if (selectedId && selectedId !== 'all') params.set('categoryId', String(selectedId));
    if (search) params.set('search', String(search));
    if (minPrice) params.set('minPrice', String(minPrice));
    if (maxPrice) params.set('maxPrice', String(maxPrice));
    if (targetPage > 1) params.set('page', String(targetPage));
    return `/categories?${params.toString()}`;
  };

  return (
    <div className="max-w-7xl mx-auto max-md:max-w-[327px] px-0 md:px-4 py-3 md:py-10">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-[11px] md:text-sm font-medium text-[#818B9C] mb-4 md:mb-8 overflow-x-auto whitespace-nowrap pb-1 md:pb-0">
        <Link href="/" className="hover:text-[#3D5BF6] transition-colors">{t('home')}</Link>
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <Link href="/categories?categoryId=all" className="hover:text-[#3D5BF6] transition-colors">{t('categories')}</Link>
        {currentCategory && currentCategoryId !== 'all' && (
          <>
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-[#3D5BF6]">{currentCategory.name}</span>
          </>
        )}
      </nav>

      <div className="flex flex-col lg:flex-row gap-4 md:gap-8">
        {/* Sidebar Filters - Categories on Top, Price Below */}
        <aside className="hidden lg:block w-full lg:w-72 shrink-0">
          <div className="sticky top-24 space-y-6">
            {/* Categories Section in Sidebar */}
            <div className="bg-white rounded-[32px] border border-[#E4E9EE] p-8 shadow-sm">
              <h3 className="text-lg font-black text-[#0B0F0E] mb-8 uppercase tracking-tight">{t('categories')}</h3>
              <div className="space-y-4">
                {/* "Barchasi" Link in Sidebar */}
                <Link
                  href="/categories?categoryId=all"
                  className="flex items-center gap-3 group cursor-pointer"
                >
                  <div className={`w-5 h-5 rounded-md border transition-all flex items-center justify-center ${
                    currentCategoryId === 'all' ? 'bg-[#3D5BF6] border-[#3D5BF6]' : 'border-[#E4E9EE] group-hover:border-[#3D5BF6]'
                  }`}>
                    {currentCategoryId === 'all' && (
                      <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-sm font-bold transition-colors ${
                    currentCategoryId === 'all' ? 'text-[#0B0F0E]' : 'text-[#818B9C] group-hover:text-[#0B0F0E]'
                  }`}>
                    {t('all')}
                  </span>
                </Link>

                {/* Individual Categories in Sidebar */}
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/categories?categoryId=${cat.id}`}
                    className="flex items-center gap-3 group cursor-pointer"
                  >
                    <div className={`w-5 h-5 rounded-md border transition-all flex items-center justify-center ${
                      currentCategoryId === String(cat.id) ? 'bg-[#3D5BF6] border-[#3D5BF6]' : 'border-[#E4E9EE] group-hover:border-[#3D5BF6]'
                    }`}>
                      {currentCategoryId === String(cat.id) && (
                        <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span className={`text-sm font-bold transition-colors ${
                      currentCategoryId === String(cat.id) ? 'text-[#0B0F0E]' : 'text-[#818B9C] group-hover:text-[#0B0F0E]'
                    }`}>
                      {cat.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Price Filter in Sidebar (Below Categories) */}
            <PriceFilter />
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1">
          {/* Header & Sorting */}
          <div className="mb-4 md:mb-10">
              <CatalogSortFilter
                sortLabels={[
                  t('allProducts'),
                  t('bestSelling'),
                  t('newest'),
                ]}
                categoryTitle={t('categories')}
                categoryLinks={categoryLinks}
                viewAllLabel={t('viewAll')}
                viewAllHref="/categories?categoryId=all"
                priceBasePath="/categories"
              />
          </div>

          {/* Products Grid */}
          {products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-2.5 md:gap-8">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 md:mt-20 flex items-center justify-center gap-2">
                  <Link
                    href={makePageHref(Math.max(1, currentPage - 1))}
                    className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl border border-[#E4E9EE] flex items-center justify-center transition-all ${
                      currentPage === 1 ? 'pointer-events-none opacity-40 text-[#AAB3C2]' : 'text-[#818B9C] hover:border-[#3D5BF6] hover:text-[#3D5BF6]'
                    }`}
                  >
                    <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                  </Link>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                    .map((p, idx, arr) => (
                      <div key={p} className="flex items-center gap-2">
                        {idx > 0 && arr[idx - 1] !== p - 1 && <span className="px-1 text-[#BCC5D4] font-black">...</span>}
                        <Link
                          href={makePageHref(p)}
                          className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl border flex items-center justify-center font-black text-sm transition-all ${
                            p === currentPage ? 'bg-[#3D5BF6] border-[#3D5BF6] text-white' : 'bg-white border-[#E4E9EE] text-[#818B9C] hover:border-[#3D5BF6] hover:text-[#3D5BF6]'
                          }`}
                        >
                          {p}
                        </Link>
                      </div>
                    ))}

                  <Link
                    href={makePageHref(Math.min(totalPages, currentPage + 1))}
                    className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl border border-[#E4E9EE] flex items-center justify-center transition-all ${
                      currentPage === totalPages ? 'pointer-events-none opacity-40 text-[#AAB3C2]' : 'text-[#818B9C] hover:border-[#3D5BF6] hover:text-[#3D5BF6]'
                    }`}
                  >
                    <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                  </Link>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-24 bg-[#F9F9F9] rounded-[40px] border-2 border-dashed border-[#E4E9EE]">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
                <svg className="w-12 h-12 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 11-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <h3 className="text-xl font-black text-[#0B0F0E] mb-3">{t('notFound')}</h3>
              <p className="text-[#818B9C] mb-10 max-w-xs mx-auto font-medium">{t('noProductsInCategory')}</p>
              <Link href="/" className="inline-flex items-center px-10 py-4 bg-[#3D5BF6] text-white font-black rounded-2xl hover:bg-[#2e47c7] transition-all shadow-xl shadow-blue-500/20 active:scale-95">
                {t('backToHome')}
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
