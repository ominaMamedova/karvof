import { getProducts, getCategories } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { getTranslation } from '@/lib/translations';
import { fuzzyFilterProducts } from '@/lib/fuzzySearch';
import PriceFilter from '@/components/PriceFilter';
import CatalogSortFilter from '@/components/CatalogSortFilter';

export default async function SearchPage({
  searchParams,
}) {
  const { q, categoryId, page = '1', minPrice, maxPrice } = await searchParams;

  const cookieStore = await cookies();
  const lang = cookieStore.get('karvo_lang')?.value || 'uz';
  const t = (key) => getTranslation(lang, key);

  const [productsData, categories] = await Promise.all([
    getProducts({
      search: q,
      category_id: categoryId === 'all' ? null : categoryId,
      page: parseInt(page, 10),
      minPrice,
      maxPrice,
    }, lang),
    getCategories(lang),
  ]);
  let products = productsData?.data ?? [];
  let usedFuzzySearch = false;
  const currentCategoryId = categoryId || 'all';
  const currentCategory = categories.find((c) => String(c.id) === String(currentCategoryId));

  const makeCategoryHref = (id) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (id && id !== 'all') params.set('categoryId', id);
    if (minPrice) params.set('minPrice', String(minPrice));
    if (maxPrice) params.set('maxPrice', String(maxPrice));
    return `/search?${params.toString()}`;
  };

  if (q && products.length === 0) {
    const fallbackData = await getProducts(
      {
        page: 1,
        limit: 200,
        category_id: categoryId === 'all' ? null : categoryId,
        minPrice,
        maxPrice,
      },
      lang
    );
    const fallbackProducts = fallbackData?.data ?? [];
    const fuzzyMatched = fuzzyFilterProducts(fallbackProducts, q, 32);
    if (fuzzyMatched.length > 0) {
      products = fuzzyMatched;
      usedFuzzySearch = true;
    }
  }
  const displayTotal = usedFuzzySearch ? products.length : (productsData?.total ?? products.length);
  const currentPage = Number.parseInt(page, 10) > 0 ? Number.parseInt(page, 10) : 1;
  const pageSize =
    productsData?.limit ??
    productsData?.per_page ??
    productsData?.pageSize ??
    (products.length > 0 ? products.length : 20);
  const totalPages = usedFuzzySearch ? 1 : Math.max(1, Math.ceil(displayTotal / Math.max(1, pageSize)));
  const categoryLinks = [
    { href: makeCategoryHref('all'), label: t('all'), active: currentCategoryId === 'all' },
    ...categories.map((cat) => ({
      href: makeCategoryHref(String(cat.id)),
      label: cat.name,
      active: currentCategoryId === String(cat.id),
    })),
  ];
  const makePageHref = (targetPage) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (categoryId && categoryId !== 'all') params.set('categoryId', String(categoryId));
    if (minPrice) params.set('minPrice', String(minPrice));
    if (maxPrice) params.set('maxPrice', String(maxPrice));
    if (targetPage > 1) params.set('page', String(targetPage));
    return `/search?${params.toString()}`;
  };

  return (
    <div className="max-w-7xl mx-auto max-md:max-w-[327px] px-0 md:px-4 py-3 md:py-10">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-[11px] md:text-sm font-medium text-[#818B9C] mb-4 md:mb-8 overflow-x-auto whitespace-nowrap pb-1 md:pb-0">
        <Link href="/" className="hover:text-[#3D5BF6] transition-colors">{t('home')}</Link>
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        {currentCategory && currentCategoryId !== 'all' ? (
          <>
            <Link href={makeCategoryHref(String(currentCategory.id))} className="hover:text-[#3D5BF6] transition-colors">
              {currentCategory.name}
            </Link>
            {q && (
              <>
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span className="text-[#3D5BF6] truncate max-w-[170px]">{q}</span>
              </>
            )}
          </>
        ) : (
          <span className="text-[#3D5BF6] truncate max-w-[170px]">{q || t('search')}</span>
        )}
      </nav>

      <div className="flex flex-col lg:flex-row gap-4 md:gap-8">
        <aside className="hidden lg:block w-full lg:w-72 shrink-0">
          <div className="sticky top-24 space-y-6">
            <div className="bg-white rounded-2xl border border-[#E4E9EE] p-6 shadow-sm">
              <h3 className="text-xl font-bold text-[#0B0F0E] mb-5">{t('categories')}</h3>
              <div className="space-y-4">
                <Link
                  href={makeCategoryHref('all')}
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
                  <span className={`text-base font-medium transition-colors ${
                    currentCategoryId === 'all' ? 'text-[#0B0F0E]' : 'text-[#818B9C] group-hover:text-[#0B0F0E]'
                  }`}>
                    {t('all')}
                  </span>
                </Link>

                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={makeCategoryHref(String(cat.id))}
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
                    <span className={`text-base font-medium transition-colors ${
                      currentCategoryId === String(cat.id) ? 'text-[#0B0F0E]' : 'text-[#818B9C] group-hover:text-[#0B0F0E]'
                    }`}>
                      {cat.name}
                    </span>
                  </Link>
                ))}
              </div>
              <Link href={makeCategoryHref('all')} className="block mt-5 text-base font-medium text-[#2F8CD6]">
                {t('viewAll')}
              </Link>

              <PriceFilter basePath="/search" embedded />
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <div className="mb-4 md:mb-10">
            <div>
              <h1 className="text-[30px] md:text-3xl font-black text-[#0B0F0E] tracking-tight leading-tight text-center md:text-left">
                {q ? `"${q}" ${t('resultsForSuffix')}` : t('search')}
              </h1>
              {products.length > 0 && (
                <p className="text-[12px] md:text-sm font-medium text-[#818B9C] mt-1.5 md:mt-2 text-center md:text-left">
                  {displayTotal} {t('foundProducts')}
                </p>
              )}
            </div>

            <div className="mt-3">
              <CatalogSortFilter
                sortLabels={[
                  t('allProducts'),
                  t('bestSelling'),
                  t('newest'),
                ]}
                categoryTitle={t('categories')}
                categoryLinks={categoryLinks}
                viewAllLabel={t('viewAll')}
                viewAllHref={makeCategoryHref('all')}
                priceBasePath="/search"
              />
            </div>
          </div>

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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-black text-[#0B0F0E] mb-3">
                {q ? t('notFound') : t('search')}
              </h2>
              <p className="text-[#818B9C] mb-10 max-w-sm mx-auto font-medium">
                {q
                  ? t('notFoundDesc')
                  : t('searchPlaceholder')}
              </p>
              <Link
                href="/"
                className="inline-flex items-center px-10 py-4 bg-[#3D5BF6] text-white font-black rounded-2xl hover:bg-[#2e47c7] transition-all shadow-xl shadow-blue-500/20 active:scale-95"
              >
                {t('backToHome')}
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
