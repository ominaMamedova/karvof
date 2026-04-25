'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getCategories, getMyReferralLinks, getProducts, getStreamStatistics } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

const PERIOD_VALUES = ['day', 'week', 'month', 'year'];

function normalizePeriod(raw) {
  if (!raw) return 'week';
  return PERIOD_VALUES.includes(raw) ? raw : 'week';
}

function normalizeText(value) {
  if (typeof value === 'string') return value.trim();
  if (value == null) return '';
  return String(value).trim();
}

function collectLookupKeysFromObject(input, depth = 0) {
  if (!input || depth > 2) return [];
  if (typeof input !== 'object') return [normalizeText(input).toLowerCase()].filter(Boolean);

  const keys = [];
  const preferredFields = ['id', 'uuid', 'code', 'streamId', 'referralId', 'productId', 'name', 'title', 'stream', 'slug'];

  preferredFields.forEach((field) => {
    const value = input?.[field];
    const normalized = normalizeText(value).toLowerCase();
    if (normalized) keys.push(normalized);
  });

  Object.entries(input).forEach(([field, value]) => {
    if (value == null) return;
    if (typeof value === 'object') {
      keys.push(...collectLookupKeysFromObject(value, depth + 1));
      return;
    }
    if (/id|code|name|title|stream|ref/i.test(field)) {
      const normalized = normalizeText(value).toLowerCase();
      if (normalized) keys.push(normalized);
    }
  });

  return Array.from(new Set(keys));
}

function getCategoryNameFromAny(source) {
  const translationTitle =
    source?.category?.translations?.[0]?.title ??
    source?.product?.category?.translations?.[0]?.title ??
    source?.productCategory?.translations?.[0]?.title ??
    '';
  return normalizeText(
    source?.categoryName ??
      source?.category?.name ??
      source?.category?.title ??
      source?.productCategoryName ??
      source?.productCategory?.name ??
      source?.product?.category?.name ??
      source?.product?.categoryName ??
      source?.groupName ??
      source?.niche ??
      source?.typeName ??
      source?.productType ??
      translationTitle
  );
}

function getSellerGroupName(row, linkByStreamKey, categoryByProductId, fallbackLabel) {
  // User requested to show product name instead of category.
  const productNamePreferred = getDesktopProductName(row, '');
  if (productNamePreferred) return productNamePreferred;

  const normalized = getCategoryNameFromAny(row);
  if (normalized) return normalized;

  const rowProductKeys = [
    row?.productId,
    row?.product?.id,
    row?.product_id,
  ]
    .map((v) => normalizeText(v).toLowerCase())
    .filter(Boolean);
  for (const key of rowProductKeys) {
    const categoryFromProduct = categoryByProductId.get(key);
    if (categoryFromProduct) return categoryFromProduct;
  }

  const lookupKeys = [
    row?.streamId,
    row?.referralLinkId,
    row?.referralId,
    row?.stream,
    row?.streamTitle,
    row?.title,
    row?.productId,
    row?.product?.id,
    row?.product_id,
    row?.id,
  ]
    .map((v) => normalizeText(v).toLowerCase())
    .filter(Boolean);
  for (const key of lookupKeys) {
    const matched = linkByStreamKey.get(key);
    if (matched) return matched;
  }

  return fallbackLabel;
}

function getDesktopProductName(row, fallbackLabel) {
  const productName = normalizeText(
    row?.stream ??
      row?.title ??
      row?.productName ??
      row?.product?.name ??
      row?.productTitle
  );
  return productName || fallbackLabel;
}

function getStreamLookupKeys(row) {
  return Array.from(
    new Set([
      ...[
        row?.streamId,
        row?.referralLinkId,
        row?.referralId,
        row?.stream,
        row?.streamTitle,
        row?.title,
        row?.productId,
        row?.product?.id,
        row?.product_id,
        row?.id,
      ]
        .map((v) => normalizeText(v).toLowerCase())
        .filter(Boolean),
      ...collectLookupKeysFromObject(row),
    ])
  );
}

function StatisticsTable({ period, onPeriodChange }) {
  const { token } = useAuth();
  const { t, language } = useLanguage();
  const [rows, setRows] = useState([]);
  const [linkByStreamKey, setLinkByStreamKey] = useState(new Map());
  const [categoryByProductId, setCategoryByProductId] = useState(new Map());
  const [inferredCategoryByStream, setInferredCategoryByStream] = useState(new Map());
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const limit = 10;

  useEffect(() => {
    if (!token) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refetch on page/period
    setIsLoading(true);
    getStreamStatistics(token, { page, limit, order: 'DESC', period })
      .then((res) => {
        if (!active) return;
        setRows(res?.data || []);
        setPages(Number(res?.pages) || 1);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, token, period]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    Promise.all([getMyReferralLinks(token), getCategories(language)])
      .then(([linksList, categoryList]) => {
        if (!active) return;
        const categoriesById = new Map(
          (Array.isArray(categoryList) ? categoryList : [])
            .map((c) => [normalizeText(c?.id).toLowerCase(), normalizeText(c?.name)])
            .filter((item) => item[0] && item[1])
        );

        const streamMap = new Map();
        const productMap = new Map();
        (Array.isArray(linksList) ? linksList : []).forEach((link) => {
          const directCategory = getCategoryNameFromAny(link);
          const productCategoryId = normalizeText(
            link?.product?.categoryId ??
            link?.product?.category?.id ??
            link?.product?.category_id ??
            link?.product?.category?.categoryId ??
            link?.categoryId ??
            link?.category_id
          ).toLowerCase();
          const productName = normalizeText(
            link?.product?.name ??
            link?.product?.title ??
            link?.title ??
            link?.stream
          ).toLowerCase();

          let categoryName = directCategory || categoriesById.get(productCategoryId) || '';
          if (!categoryName && productName) {
            // Heuristic: if API did not return explicit category, infer by name match.
            for (const [catId, catName] of categoriesById.entries()) {
              if (!catId || !catName) continue;
              const catNameNormalized = normalizeText(catName).toLowerCase();
              if (!catNameNormalized) continue;
              if (productName.includes(catNameNormalized) || catNameNormalized.includes(productName)) {
                categoryName = catName;
                break;
              }
            }
          }
          if (!categoryName) return;

          const streamKeys = [
            link?.id,
            link?.referralId,
            link?.streamId,
            link?.code,
            link?.title,
            link?.stream,
        ]
          .map((v) => normalizeText(v).toLowerCase())
          .filter(Boolean);
        streamKeys.push(...collectLookupKeysFromObject(link));
        const uniqStreamKeys = Array.from(new Set(streamKeys));
        uniqStreamKeys.forEach((k) => streamMap.set(k, categoryName));

        const productKeys = [
          link?.productId,
          link?.product?.id,
          link?.product?.productId,
          link?.product?.uuid,
          link?.product?.sku,
          ...collectLookupKeysFromObject(link?.product),
        ]
          .map((v) => normalizeText(v).toLowerCase())
          .filter(Boolean);
        Array.from(new Set(productKeys)).forEach((k) => productMap.set(k, categoryName));
        });

        setLinkByStreamKey(streamMap);
        setCategoryByProductId(productMap);
      })
      .catch(() => {
        if (!active) return;
        setLinkByStreamKey(new Map());
        setCategoryByProductId(new Map());
      });
    return () => {
      active = false;
    };
  }, [token, language]);

  useEffect(() => {
    let active = true;
    const loadInferredCategories = async () => {
      if (!rows.length) {
        if (active) setInferredCategoryByStream(new Map());
        return;
      }
      const map = new Map();
      const titles = Array.from(
        new Set(
          rows
            .map((row) => getDesktopProductName(row, ''))
            .map((name) => normalizeText(name))
            .filter(Boolean)
        )
      ).slice(0, 12);

      await Promise.all(
        titles.map(async (title) => {
          try {
            const res = await getProducts({ search: title, page: 1, limit: 3 }, language);
            const first = Array.isArray(res?.data) ? res.data[0] : null;
            const categoryName = getCategoryNameFromAny(first);
            if (categoryName) {
              map.set(normalizeText(title).toLowerCase(), categoryName);
            }
          } catch {
            // best-effort fallback, ignore errors
          }
        })
      );
      if (active) setInferredCategoryByStream(map);
    };
    loadInferredCategories();
    return () => {
      active = false;
    };
  }, [rows, language]);

  const header = useMemo(
    () => [
      { key: 'stream', label: t('sellerStatsSeller') || 'Sotuvchi', sticky: true },
      { key: 'profit', label: t('sellerStatsProfit') || 'Foyda' },
      { key: 'visits', label: t('sellerStatsVisits') || 'Tashrif' },
      { key: 'newOrders', label: t('sellerStatsNew') || 'Yangi' },
      { key: 'acceptedOrders', label: t('sellerStatsAccepted') || 'Qabul qilingan' },
      { key: 'deliveringOrders', label: t('sellerStatsDelivering') || 'Yetkazilmoqda' },
      { key: 'deliveredOrders', label: t('sellerStatsDelivered') || 'Yetkazib berildi' },
      { key: 'returnedOrders', label: t('sellerStatsReturned') || 'Qaytib keldi' },
      { key: 'holdOrders', label: t('sellerStatsHold') || 'HOLD' },
      { key: 'archivedOrders', label: t('sellerStatsArchived') || 'Arxivlandi' },
    ],
    [t]
  );

  return (
    <div className="rounded-[16px] border border-[#E4E9EE] bg-white p-4 md:p-6">
      <div className="mb-4">
        <div className="relative w-full max-w-[314px]">
          <select
            value={period}
            aria-label={t('statsPeriodLabel')}
            onChange={(e) => onPeriodChange(e.target.value)}
            className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-[#E4E9EE] bg-white pl-3 pr-8 text-[12px] font-bold text-[#0B0F0E] shadow-[0_1px_2px_rgba(15,23,42,0.06)] outline-none transition hover:border-[#3D5BF6] focus:border-[#3D5BF6] focus:ring-2 focus:ring-[#3D5BF6]/15"
          >
            <option value="day">{t('statsPeriodDay')}</option>
            <option value="week">{t('statsPeriodWeek')}</option>
            <option value="month">{t('statsPeriodMonth')}</option>
            <option value="year">{t('statsPeriodYear')}</option>
          </select>
          <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#818B9C]">
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      <div className="-mx-1 overflow-x-auto overscroll-x-contain rounded-xl border border-[#EEF1F5] px-1 sm:mx-0 sm:px-0 lg:overflow-visible">
        <table className="w-full min-w-[980px] text-[12px] lg:min-w-0">
          <thead>
            <tr className="text-left text-[#0B0F0E] border-b border-[#EEF1F5]">
              {header.map((h) => (
                <th key={h.key} className={`py-2.5 px-2 font-bold ${h.sticky ? '' : ''}`}>
                  <span className="block leading-4 break-words text-[11px]">{h.label}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={header.length} className="py-6 text-center text-[#818B9C]">
                  {t('loading') || 'Loading...'}
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={header.length} className="py-6 text-center text-[#818B9C]">
                  {t('noData') || "Ma'lumot topilmadi"}
                </td>
              </tr>
            ) : (
              rows.map((r, idx) => (
                <tr
                  key={`${r.stream}-${idx}`}
                  className={`border-b border-[#EEF1F5] last:border-0 ${idx % 2 === 0 ? 'bg-[#F8FAFD]' : 'bg-white'}`}
                >
                  <td className="py-3 px-2 text-[#818B9C] font-semibold">
                    <span className="block pr-2 line-clamp-2 lg:hidden">
                      {(() => {
                        const strict = getSellerGroupName(r, linkByStreamKey, categoryByProductId, '');
                        if (strict) return strict;
                        const streamName = normalizeText(getDesktopProductName(r, '')).toLowerCase();
                        return inferredCategoryByStream.get(streamName) || (t('emptyValue') || '-');
                      })()}
                    </span>
                    <span className="hidden pr-2 line-clamp-2 lg:block">
                      {getDesktopProductName(r, t('emptyValue') || '-')}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-[#818B9C] font-semibold whitespace-nowrap text-center">
                    {formatPrice(Number(r.profit) || 0)}
                  </td>
                  <td className="py-3 px-2 text-[#818B9C] tabular-nums text-center">{Number(r.visits) || 0}</td>
                  <td className="py-3 px-2 text-[#818B9C] tabular-nums text-center">{Number(r.newOrders) || 0}</td>
                  <td className="py-3 px-2 text-[#818B9C] tabular-nums text-center">{Number(r.acceptedOrders) || 0}</td>
                  <td className="py-3 px-2 text-[#818B9C] tabular-nums text-center">{Number(r.deliveringOrders) || 0}</td>
                  <td className="py-3 px-2 text-[#818B9C] tabular-nums text-center">{Number(r.deliveredOrders) || 0}</td>
                  <td className="py-3 px-2 text-[#818B9C] tabular-nums text-center">{Number(r.returnedOrders) || 0}</td>
                  <td className="py-3 px-2 text-[#818B9C] tabular-nums text-center">{Number(r.holdOrders) || 0}</td>
                  <td className="py-3 px-2 text-[#818B9C] tabular-nums text-center">{Number(r.archivedOrders) || 0}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 ? (
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-9 px-3 rounded-xl border border-[#E4E9EE] bg-white text-[12px] font-bold text-[#0B0F0E] disabled:opacity-50"
          >
            {t('prev') || 'Prev'}
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(pages, 5) }).map((_, idx) => {
              const start = Math.max(1, Math.min(page - 2, pages - 4));
              const p = pages <= 5 ? idx + 1 : start + idx;
              const isActive = p === page;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-xl border text-[12px] font-bold ${
                    isActive
                      ? 'bg-[#0B0F0E] border-[#0B0F0E] text-white'
                      : 'bg-white border-[#E4E9EE] text-[#0B0F0E]'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            className="h-9 px-3 rounded-xl border border-[#E4E9EE] bg-white text-[12px] font-bold text-[#0B0F0E] disabled:opacity-50"
          >
            {t('next') || 'Next'}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function StatisticsWithPeriod() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const period = normalizePeriod(searchParams.get('period'));
  return (
    <StatisticsTable
      key={period}
      period={period}
      onPeriodChange={(next) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('period', next);
        params.delete('page');
        router.push(`/profile/statistics?${params.toString()}`);
      }}
    />
  );
}

export default function ProfileStatisticsPage() {
  const { t } = useLanguage();
  return (
    <Suspense
      fallback={
        <div className="rounded-[16px] border border-[#E4E9EE] bg-white p-8 text-center text-sm text-[#818B9C]">
          {t('loading')}
        </div>
      }
    >
      <StatisticsWithPeriod />
    </Suspense>
  );
}
