'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getSellerContest } from '@/lib/api';

const CELL_EMPTY = '\u2014';

function formatContestDate(iso, langCode) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const loc = langCode === 'ru' ? 'ru-RU' : langCode === 'en' ? 'en-GB' : 'uz-UZ';
  return d.toLocaleDateString(loc, { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function mapContestRow(r, idx, offset) {
  const sellerName =
    r.sellerName ??
    r.seller?.fullName ??
    r.seller?.name ??
    r.name ??
    r.userName ??
    r.user?.name ??
    CELL_EMPTY;
  const sold = Number(r.sold ?? r.soldCount ?? r.totalSold ?? r.count ?? r.amount ?? 0);
  const rank = r.rank ?? r.place ?? r.position ?? offset + idx + 1;
  return {
    id: String(r.sellerId ?? r.id ?? `row-${rank}`),
    sellerName,
    sold: Number.isFinite(sold) ? sold : 0,
    rank: Number(rank) || offset + idx + 1,
  };
}

function ContestPagination({ page, pages, isLoading, onPrev, onNext, onSelect, t }) {
  if (pages <= 1) return null;

  const showEllipsis = pages > 5;
  const pageButtons = showEllipsis ? [1, 2].filter((p) => p <= pages) : Array.from({ length: Math.min(pages, 5) }, (_, i) => i + 1);

  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-1 sm:justify-end sm:gap-2">
      <button
        type="button"
        disabled={page <= 1 || isLoading}
        onClick={onPrev}
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4E9EE] bg-white text-[#818B9C] transition hover:border-[#3D5BF6] hover:text-[#3D5BF6] disabled:opacity-40"
        aria-label={t('prev')}
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {!showEllipsis
        ? pageButtons.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onSelect(p)}
              className={`h-9 min-w-[2.25rem] rounded-xl border px-2 text-[12px] font-bold ${
                p === page
                  ? 'border-[#3D5BF6] bg-[#3D5BF6] text-white'
                  : 'border-[#E4E9EE] bg-white text-[#0B0F0E] hover:border-[#BCC5D4]'
              }`}
            >
              {p}
            </button>
          ))
        : (
            <>
              {pageButtons.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onSelect(p)}
                  className={`h-9 min-w-[2.25rem] rounded-xl border px-2 text-[12px] font-bold ${
                    p === page
                      ? 'border-[#3D5BF6] bg-[#3D5BF6] text-white'
                      : 'border-[#E4E9EE] bg-white text-[#0B0F0E] hover:border-[#BCC5D4]'
                  }`}
                >
                  {p}
                </button>
              ))}
              <span className="px-1 text-[13px] font-medium text-[#BCC5D4]">…</span>
              <button
                type="button"
                onClick={() => onSelect(pages)}
                className={`h-9 min-w-[2.25rem] rounded-xl border px-2 text-[12px] font-bold ${
                  page === pages
                    ? 'border-[#3D5BF6] bg-[#3D5BF6] text-white'
                    : 'border-[#E4E9EE] bg-white text-[#0B0F0E] hover:border-[#BCC5D4]'
                }`}
              >
                {pages}
              </button>
            </>
          )}

      <button
        type="button"
        disabled={page >= pages || isLoading}
        onClick={onNext}
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4E9EE] bg-white text-[#818B9C] transition hover:border-[#3D5BF6] hover:text-[#3D5BF6] disabled:opacity-40"
        aria-label={t('next')}
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}

export default function ProfileContestPage() {
  const { token, user } = useAuth();
  const { t, language } = useLanguage();
  const isSeller = user?.role === 'seller';

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [prizesUrl, setPrizesUrl] = useState(null);
  const limit = 10;

  const localeNum = useMemo(
    () => (language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-US' : 'uz-UZ'),
    [language]
  );

  useEffect(() => {
    if (!token || !isSeller) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refetch
    setIsLoading(true);
    getSellerContest(token, { page, limit })
      .then((res) => {
        if (!active) return;
        setProgressPercent(res.progressPercent ?? 0);
        setStartDate(res.startDate ?? null);
        setEndDate(res.endDate ?? null);
        setPrizesUrl(res.prizesUrl ?? null);
        const offset = ((res.page ?? page) - 1) * limit;
        const raw = res.rows || [];
        setRows(raw.map((r, i) => mapContestRow(r, i, offset)));
        const total = Number(res.total) ?? raw.length;
        const apiPages = Number(res.pages);
        const fallback = Math.max(1, Math.ceil(total / limit) || 1);
        setPages(apiPages > 0 ? apiPages : fallback);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, isSeller, page]);

  const startLabel = startDate ? `${formatContestDate(startDate, language)} ${t('sellerContestPeriodFrom')}` : '';
  const endLabel = endDate ? `${formatContestDate(endDate, language)} ${t('sellerContestPeriodTo')}` : '';

  if (!isSeller) {
    return (
      <div className="rounded-[16px] border border-[#E4E9EE] bg-[#F9FAFB] p-6 text-center text-sm text-[#818B9C]">
        {t('sellerRequestsBuyerHint')}
      </div>
    );
  }

  return (
    <div className="rounded-[16px] border border-[#E4E9EE] bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-4 md:p-5">
      <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-start sm:justify-between">
        <h2 className="text-base font-bold leading-tight text-[#0B0F0E] sm:text-[17px] md:text-lg">{t('sellerContest')}</h2>
        <div className="w-full sm:w-auto sm:min-w-[260px]">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EEF1F5]">
            <div
              className="h-full rounded-full bg-[#3D5BF6] transition-[width] duration-300"
              style={{ width: `${progressPercent}%` }}
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
          {(startLabel || endLabel) && (
            <div className="mt-2 flex flex-col justify-between gap-1 text-[11px] text-[#818B9C] sm:flex-row sm:text-[12px]">
              <span>{startLabel}</span>
              <span className="sm:text-right">{endLabel}</span>
            </div>
          )}
          {prizesUrl ? (
            <a
              href={prizesUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={t('opensInNewTab')}
              className="mt-3 inline-flex h-10 w-full shrink-0 items-center justify-center rounded-xl border border-[#E4E9EE] bg-[#F3F4F6] px-4 text-[13px] font-bold text-[#0B0F0E] transition hover:border-[#BCC5D4] sm:h-9"
            >
              {t('sellerContestPrizes')}
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="mt-3 inline-flex h-10 w-full cursor-not-allowed shrink-0 items-center justify-center rounded-xl border border-[#EEF1F5] bg-[#F9FAFB] px-4 text-[13px] font-semibold text-[#BCC5D4] sm:h-9"
            >
              {t('sellerContestPrizes')}
            </button>
          )}
        </div>
      </div>

      <div className="-mx-1 overflow-x-auto overscroll-x-contain rounded-xl border border-[#EEF1F5] px-1 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[360px] text-left text-[12px] sm:text-[13px]">
          <caption className="sr-only">{t('sellerContest')}</caption>
          <thead>
            <tr className="bg-[#F8FAFD]">
              <th className="border-b border-[#EEF1F5] px-3 py-3.5 text-[11px] font-bold uppercase tracking-wide text-[#0B0F0E] first:pl-4 md:first:pl-5">
                {t('sellerRequestIndex')}
              </th>
              <th className="border-b border-[#EEF1F5] px-3 py-3.5 text-[11px] font-bold uppercase tracking-wide text-[#0B0F0E]">
                {t('sellerContestSellerCol')}
              </th>
              <th className="border-b border-[#EEF1F5] px-3 py-3.5 text-[11px] font-bold uppercase tracking-wide text-[#0B0F0E] last:pr-4 md:last:pr-5">
                {t('sellerContestSold')}
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={3} className="py-12 text-center text-[13px] text-[#818B9C]">
                  {t('loading')}
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-12 text-center text-[13px] text-[#818B9C]">
                  {t('sellerContestEmpty')}
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr
                  key={row.id}
                  className={`border-b border-[#EEF1F5] last:border-b-0 ${idx % 2 === 0 ? 'bg-white' : 'bg-[#FAFBFC]'}`}
                >
                  <td className="px-3 py-4 align-middle text-[13px] font-medium tabular-nums text-[#0B0F0E] first:pl-4 md:first:pl-5">
                    {String(row.rank).padStart(2, '0')}
                  </td>
                  <td className="max-w-[200px] px-3 py-4 align-middle text-[13px] text-[#0B0F0E]">
                    <span className="line-clamp-2 break-words">{row.sellerName}</span>
                  </td>
                  <td className="px-3 py-4 align-middle text-[13px] font-bold tabular-nums text-[#0B0F0E] last:pr-4 md:last:pr-5">
                    {row.sold.toLocaleString(localeNum)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ContestPagination
        page={page}
        pages={pages}
        isLoading={isLoading}
        t={t}
        onPrev={() => setPage((p) => Math.max(1, p - 1))}
        onNext={() => setPage((p) => Math.min(pages, p + 1))}
        onSelect={(p) => setPage(p)}
      />

      <p className="mt-4 text-[11px] leading-relaxed text-[#818B9C] sm:text-[12px]">{t('sellerContestFootnote')}</p>
    </div>
  );
}
