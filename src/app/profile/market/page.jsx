'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { createReferralLink, getCategories, getMyReferralLinks, getProducts, getReferralLinkAds } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

export default function ProfileMarketPage() {
  const router = useRouter();
  const { user, token } = useAuth();
  const { t, language } = useLanguage();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [links, setLinks] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [streamTitle, setStreamTitle] = useState('');
  const [streamDiscount, setStreamDiscount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createError, setCreateError] = useState('');
  const [adsState, setAdsState] = useState({ open: false, loading: false, error: '', data: null, refId: null });
  const limit = 6;
  const [maxDiscount, setMaxDiscount] = useState(30000);

  useEffect(() => {
    if (user?.role !== 'seller') return;
    getCategories(language).then((list) => setCategories(Array.isArray(list) ? list : []));
  }, [language, user?.role]);

  useEffect(() => {
    if (user?.role !== 'seller' || !token) return;
    getMyReferralLinks(token).then((list) => setLinks(Array.isArray(list) ? list : []));
  }, [token, user?.role]);

  useEffect(() => {
    if (user?.role !== 'seller') return;
    getProducts({ page, limit, search, category_id: categoryId }, language).then((res) => {
      setProducts(res?.data || []);
      setTotal(Number(res?.total) || 0);
    });
  }, [activeTab, categoryId, language, page, search, user?.role]);

  const linkByProductId = useMemo(() => {
    const map = new Map();
    links.forEach((l) => {
      const pid = l?.product?.id || l?.productId || l?.product?.productId;
      if (pid) map.set(String(pid), l);
    });
    return map;
  }, [links]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);

  const getProductPayment = (product) => {
    const payment =
      Number(product?.commissionAmount) ||
      Number(product?.paymentAmount) ||
      Number(product?.payment) ||
      Number(product?.benefit) ||
      0;
    return payment > 0 ? payment : null;
  };

  const getProductStock = (product) => {
    const stock =
      Number(product?.stock) ||
      Number(product?.quantity) ||
      Number(product?.inventory) ||
      Number(product?.availableCount) ||
      0;
    return stock > 0 ? stock : null;
  };

  useEffect(() => {
    if (safePage !== page) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sahifa jadval hajmi qisqarganda chegaralanadi
      setPage(safePage);
    }
  }, [page, safePage]);

  return (
    <div className="rounded-[16px] border border-[#E4E9EE] bg-white p-4 md:p-6">
      <div className="flex flex-col gap-3 md:gap-4 mb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="w-full">
            <div className="w-full max-w-[760px] flex">
              <div className="relative shrink-0">
                <select
                  value={categoryId}
                  onChange={(e) => {
                    setPage(1);
                    setCategoryId(e.target.value);
                  }}
                  className="h-10 pl-3.5 pr-9 rounded-l-xl rounded-r-none border border-[#E4E9EE] bg-white focus:outline-none focus:border-[#3D5BF6] focus:ring-4 focus:ring-[#3D5BF6]/5 text-[13px] font-semibold text-[#0B0F0E] appearance-none"
                >
                  <option value="all">{t('categories') || 'Kategoriyalar'}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <svg className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-[#818B9C] pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            <input
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder={t('search')}
              autoComplete="off"
              className="w-full h-10 px-3.5 rounded-r-xl rounded-l-none border border-l-0 border-[#E4E9EE] bg-[#F9F9F9] focus:outline-none focus:border-[#3D5BF6] focus:ring-4 focus:ring-[#3D5BF6]/5 text-[13px] font-medium placeholder:text-[#BCC5D4]"
            />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <div key={product.id} className="mx-auto w-full max-w-[327px] rounded-xl border border-[#EEF1F5] p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.image || '/placeholder.png'}
              alt={product.name}
              className="mb-3 w-full aspect-square rounded-lg bg-[#F8FAFD] object-contain"
            />
            <p className="text-sm font-semibold leading-tight text-[#0B0F0E] line-clamp-2">{product.name}</p>
            <p className="mt-1 text-sm font-bold text-[#3D5BF6]">{formatPrice(product.price)} {t('currency')}</p>
            <p className="mt-2 text-sm text-[#818B9C]">
              To&apos;lov:{' '}
              <span className="font-semibold text-[#0B0F0E]">
                {getProductPayment(product) ? `${formatPrice(getProductPayment(product))} ${t('currency')}` : t('emptyValue')}
              </span>
            </p>
            <p className="mt-1 text-sm text-[#818B9C]">
              Zaxirada:{' '}
              <span className="font-semibold text-[#0B0F0E]">
                {getProductStock(product) ? `${getProductStock(product)} ta` : t('emptyValue')}
              </span>
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                className="h-9 w-[calc((100%-0.5rem)/2)] sm:w-[159.5px] rounded-lg bg-[#F3F4F6] text-[#313736] text-[13px] font-bold"
                onClick={async () => {
                  const link = linkByProductId.get(String(product.id));
                  if (!link?.id) {
                    setAdsState({ open: true, loading: false, error: t('sellerAdsCreateFirst'), data: null, refId: null });
                    return;
                  }
                  if (!token) return;
                  setAdsState({ open: true, loading: true, error: '', data: null, refId: link.id });
                  try {
                    const data = await getReferralLinkAds(token, link.id);
                    setAdsState({ open: true, loading: false, error: '', data, refId: link.id });
                  } catch (e) {
                    setAdsState({ open: true, loading: false, error: e?.message || t('registerFailed'), data: null, refId: link.id });
                  }
                }}
              >
                {t('sellerMarketPromote') || 'Promote'}
              </button>
              <button
                type="button"
                className="h-9 w-[calc((100%-0.5rem)/2)] sm:w-[159.5px] rounded-lg bg-[#3D5BF6] text-white text-[13px] font-bold"
                onClick={() => {
                  setSelectedProduct(product);
                  setStreamTitle(product?.name ? String(product.name).slice(0, 64) : '');
                  setStreamDiscount('');
                  setCreateError('');
                  const fromCommission = Number(product?.maxDiscountFromCommission);
                  const fromCommissionAmount = Number(product?.commissionAmount);
                  const computed =
                    Number.isFinite(fromCommission) && fromCommission >= 0
                      ? Math.floor(fromCommission)
                      : Number.isFinite(fromCommissionAmount) && fromCommissionAmount > 0
                        ? Math.floor(fromCommissionAmount)
                        : 30000;
                  setMaxDiscount(computed);
                  setIsCreateOpen(true);
                }}
              >
                {t('sellerMarketCreateStream') || 'Create stream'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="w-8 h-8 rounded-lg border border-[#E4E9EE] bg-white text-[#818B9C] grid place-items-center disabled:opacity-50"
            aria-label={t('prev') || 'Prev'}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
            .map((p, idx, arr) => (
              <div key={p} className="flex items-center gap-1.5">
                {idx > 0 && arr[idx - 1] !== p - 1 && <span className="px-1 text-[#BCC5D4] text-sm font-bold">...</span>}
                <button
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg border text-[12px] font-bold ${
                    p === page
                      ? 'bg-[#3D5BF6] border-[#3D5BF6] text-white'
                      : 'bg-white border-[#E4E9EE] text-[#0B0F0E]'
                  }`}
                >
                  {p}
                </button>
              </div>
            ))}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="w-8 h-8 rounded-lg border border-[#E4E9EE] bg-white text-[#818B9C] grid place-items-center disabled:opacity-50"
            aria-label={t('next') || 'Next'}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}

      {isCreateOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => !isSubmitting && setIsCreateOpen(false)} />
          <div className="relative w-full max-w-[520px] bg-white rounded-[16px] border border-[#E4E9EE] shadow-xl p-4 md:p-5">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-base font-bold text-[#0B0F0E]">{t('sellerCreateStream') || 'Oqim yaratish'}</p>
                <p className="text-[12px] text-[#818B9C] mt-1">{selectedProduct?.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                disabled={isSubmitting}
                className="text-[#BCC5D4] hover:text-[#818B9C] disabled:opacity-60"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#0B0F0E] uppercase tracking-[0.05em] mb-1.5 ml-1">{t('sellerStreamTitle') || 'Sarlavha'}</label>
                <input
                  value={streamTitle}
                  onChange={(e) => setStreamTitle(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E4E9EE] bg-[#F9F9F9] focus:outline-none focus:border-[#3D5BF6] focus:ring-4 focus:ring-[#3D5BF6]/5 text-[13px] font-medium placeholder:text-[#BCC5D4]"
                  placeholder={t('sellerStreamTitlePlaceholder') || 'Masalan: Maxsus chegirma'}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#0B0F0E] uppercase tracking-[0.05em] mb-1.5 ml-1">{t('sellerStreamDiscount') || 'Chegirma (so‘m)'}</label>
                <input
                  value={streamDiscount}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^\d]/g, '').slice(0, 9);
                    const n = Number(raw || 0);
                    if (n > maxDiscount) {
                      setCreateError((t('sellerStreamDiscountMax') || 'Discount limit exceeded') + ` (${maxDiscount})`);
                      setStreamDiscount(String(maxDiscount));
                      return;
                    }
                    setCreateError('');
                    setStreamDiscount(raw);
                  }}
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E4E9EE] bg-[#F9F9F9] focus:outline-none focus:border-[#3D5BF6] focus:ring-4 focus:ring-[#3D5BF6]/5 text-[13px] font-medium placeholder:text-[#BCC5D4]"
                  placeholder="0"
                  inputMode="numeric"
                />
                <p className="text-[11px] text-[#818B9C] mt-1 ml-1">
                  {t('sellerStreamDiscountHint') || 'Chegirma chegarasi'}: 0 - {maxDiscount}
                </p>
              </div>
            </div>

            {createError ? (
              <p className="text-sm text-red-500 font-semibold mt-3">{createError}</p>
            ) : null}

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                disabled={isSubmitting}
                className="h-10 px-4 rounded-xl border border-[#E4E9EE] bg-white text-[13px] font-bold text-[#0B0F0E] disabled:opacity-60"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                disabled={isSubmitting || !token || !selectedProduct?.id || !streamTitle || !!createError}
                onClick={async () => {
                  if (!token || !selectedProduct?.id) return;
                  setIsSubmitting(true);
                  setCreateError('');
                  try {
                    const discountNumRaw = Number(streamDiscount || 0);
                    const discountNum = Math.max(0, Math.floor(Number.isFinite(discountNumRaw) ? discountNumRaw : 0));
                    if (discountNum > maxDiscount) {
                      setIsSubmitting(false);
                      setCreateError((t('sellerStreamDiscountMax') || `Discount must not be greater than`) + ` ${maxDiscount}.`);
                      return;
                    }
                    const payload = {
                      product: { id: String(selectedProduct.id) },
                      title: streamTitle,
                      discountApplied: discountNum,
                    };
                    const created = await createReferralLink(token, payload);
                    const createdId = created?.id || created?.data?.id;
                    const createdLink = created?.link || created?.data?.link;
                    setIsCreateOpen(false);
                    setIsSubmitting(false);
                    // refresh my links cache (best-effort)
                    getMyReferralLinks(token).then((list) => setLinks(Array.isArray(list) ? list : []));
                    router.push('/profile/stream');
                    if (createdLink) {
                      try { await navigator.clipboard.writeText(createdLink); } catch {}
                    }
                    return createdId;
                  } catch (e) {
                    setIsSubmitting(false);
                    setCreateError(e?.message || t('registerFailed'));
                  }
                }}
                className="h-10 px-4 rounded-xl bg-[#1D9E34] text-white text-[13px] font-bold disabled:opacity-60"
              >
                {t('sellerCreateStreamBtn') || 'Oqim yaratish'}
              </button>
            </div>
          </div>
        </div>
      )}

      {adsState.open && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setAdsState((s) => ({ ...s, open: false }))} />
          <div className="relative w-full max-w-[560px] bg-white rounded-[16px] border border-[#E4E9EE] shadow-xl p-4 md:p-5">
            <div className="flex items-start justify-between gap-3 mb-3">
              <p className="text-base font-bold text-[#0B0F0E]">{t('sellerAdsTitle') || 'Reklama'}</p>
              <button
                type="button"
                onClick={() => setAdsState((s) => ({ ...s, open: false }))}
                className="text-[#BCC5D4] hover:text-[#818B9C]"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {adsState.loading ? (
              <p className="text-sm text-[#818B9C]">{t('loading') || 'Loading...'}</p>
            ) : adsState.error ? (
              <p className="text-sm text-red-500 font-semibold">{adsState.error}</p>
            ) : (
              <div className="rounded-xl bg-[#F8FAFD] border border-[#EEF1F5] p-3 text-xs text-[#0B0F0E] overflow-auto max-h-[50vh]">
                <pre className="whitespace-pre-wrap break-words">{JSON.stringify(adsState.data, null, 2)}</pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
