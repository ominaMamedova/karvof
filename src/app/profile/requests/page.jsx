'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getSellerOrderRequests } from '@/lib/api';

/** Bo'sh kataklar (barcha tillarda bir xil belgi) */
const CELL_EMPTY = '\u2014';

function parseRequestRow(row, index, dash = CELL_EMPTY) {
  const operatorCandidate =
    row.operatorName ??
    row.operator?.name ??
    row.operatorTitle ??
    (row.operator != null && row.operator !== '' ? String(row.operator) : '');
  const operator = operatorCandidate || dash;
  const product =
    row.productTitle ??
    row.product?.title ??
    row.productName ??
    row.product?.name ??
    row.mahsulot ??
    dash;
  const flowUrl =
    row.streamUrl ??
    row.referralUrl ??
    row.referralLink ??
    row.link ??
    row.oqimUrl ??
    row.flowUrl ??
    row.url ??
    '';
  const customerName =
    row.clientName ??
    row.customerName ??
    row.fullName ??
    row.name ??
    row.buyerName ??
    row.client?.name ??
    '';
  const phone = row.clientPhone ?? row.customerPhone ?? row.phone ?? row.client?.phone ?? '';
  const region =
    row.regionName ??
    row.region ??
    row.viloyat ??
    row.address?.region ??
    row.regionLabel ??
    dash;
  const statusRaw = String(row.status ?? row.state ?? '').toLowerCase().trim();
  return {
    id: row.id ?? row.uuid ?? `req-${index}`,
    operator,
    product,
    flowUrl: typeof flowUrl === 'string' ? flowUrl.trim() : '',
    customerName: customerName ? String(customerName).trim() : '',
    phone: phone ? String(phone).trim() : '',
    region: region ? String(region) : dash,
    statusRaw,
  };
}

function requestStatusKind(statusRaw) {
  if (!statusRaw) return 'unknown';
  if (
    ['answered', 'replied', 'completed', 'done', 'processed', 'resolved', 'closed', 'delivered'].includes(statusRaw)
  ) {
    return 'answered';
  }
  if (
    ['pending', 'new', 'processing', 'process', 'in_progress', 'in-progress', 'progress', 'waiting'].includes(
      statusRaw
    )
  ) {
    return 'pending';
  }
  return 'unknown';
}

/** Rasmdagidek: +998 99 842 7… */
function formatPhoneDisplay(phone) {
  if (!phone) return '';
  const s = String(phone).replace(/\s/g, '');
  if (s.length < 6) return phone;
  const visible = s.slice(0, 13);
  return visible.length < s.length ? `${visible}…` : visible;
}

function RequestsPagination({ page, pages, isLoading, onPrev, onNext, onSelect, t }) {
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

export default function ProfileRequestsPage() {
  const { token, user } = useAuth();
  const { t, language } = useLanguage();
  const isSeller = user?.role === 'seller';

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const limit = 10;

  const headerCols = useMemo(
    () => [
      { key: 'num', label: t('sellerRequestIndex') },
      { key: 'op', label: t('sellerRequestOperator') },
      { key: 'product', label: t('sellerRequestProduct') },
      { key: 'flow', label: t('sellerRequestFlow') },
      { key: 'customer', label: t('sellerRequestCustomer') },
      { key: 'region', label: t('regionLabel') },
      { key: 'status', label: t('status') },
    ],
    [t]
  );

  useEffect(() => {
    if (!token || !isSeller) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refetch on page
    setIsLoading(true);
    getSellerOrderRequests(token, { page, limit, lang: language })
      .then((res) => {
        if (!active) return;
        const raw = res?.data || [];
        setRows(raw.map((r, i) => parseRequestRow(r, i)));
        const totalRaw = res?.total;
        const total =
          totalRaw != null && totalRaw !== '' && Number.isFinite(Number(totalRaw))
            ? Number(totalRaw)
            : raw.length;
        const apiPages = Number(res?.pages);
        const fallback = Math.max(1, Math.ceil(total / limit) || 1);
        setPages(apiPages > 0 ? apiPages : fallback);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, isSeller, page, language]);

  const statusLabel = (kind, statusRaw) => {
    if (kind === 'pending') return t('sellerInProgress');
    if (kind === 'answered') return t('sellerRequestAnswered');
    return statusRaw || t('emptyValue');
  };

  const statusClass = (kind) => {
    if (kind === 'pending') return 'text-[#E68600] font-semibold';
    if (kind === 'answered') return 'text-[#0891B2] font-semibold';
    return 'text-[#818B9C]';
  };

  if (!isSeller) {
    return (
      <div className="rounded-[16px] border border-[#E4E9EE] bg-[#F9FAFB] p-6 text-center text-sm text-[#818B9C]">
        {t('sellerRequestsBuyerHint')}
      </div>
    );
  }

  return (
    <div className="rounded-[16px] border border-[#E4E9EE] bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-4 md:p-5">
      <h2 className="mb-3 text-base font-bold leading-tight text-[#0B0F0E] sm:mb-4 sm:text-[17px] md:text-lg">
        {t('sellerRequests')}
      </h2>

      <div className="rounded-xl border border-[#EEF1F5]">
        <table className="w-full table-fixed text-left text-[12px] sm:text-[13px]">
          <caption className="sr-only">{t('sellerRequestsTableCaption')}</caption>
          <thead>
            <tr className="bg-[#F8FAFD]">
              {headerCols.map((col) => (
                <th
                  key={col.key}
                  className="border-b border-[#EEF1F5] px-3 py-3.5 text-[11px] font-bold uppercase tracking-wide text-[#0B0F0E] first:pl-4 last:pr-4 md:first:pl-5 md:last:pr-5"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-[13px] text-[#818B9C]">
                  {t('loading')}
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-[13px] text-[#818B9C]">
                  <div className="mx-auto max-w-[560px] space-y-2 px-3">
                    <p>{t('noData')}</p>
                    <p className="text-[12px] leading-relaxed">{t('sellerRequestsFootnote') || t('sellerContestFootnote')}</p>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const globalNum = (page - 1) * limit + idx + 1;
                const num = String(globalNum).padStart(2, '0');
                const kind = requestStatusKind(row.statusRaw);
                const href = row.flowUrl && /^https?:\/\//i.test(row.flowUrl) ? row.flowUrl : null;
                const flowText = row.flowUrl || t('emptyValue');
                const linkLabel =
                  flowText.length > 48 ? `${flowText.slice(0, 46)}…` : flowText;

                return (
                  <tr
                    key={row.id}
                    className={`border-b border-[#EEF1F5] last:border-b-0 ${idx % 2 === 0 ? 'bg-white' : 'bg-[#FAFBFC]'}`}
                  >
                    <td className="px-3 py-4 align-middle text-[13px] font-medium tabular-nums text-[#0B0F0E] first:pl-4 md:first:pl-5">
                      {num}
                    </td>
                    <td className="px-3 py-4 align-middle text-[13px] text-[#0B0F0E]">{row.operator}</td>
                    <td className="max-w-[200px] px-3 py-4 align-middle text-[13px] text-[#0B0F0E]">
                      <span className="line-clamp-2 break-words">{row.product}</span>
                    </td>
                    <td className="max-w-[220px] px-3 py-4 align-middle text-[13px]">
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={t('opensInNewTab')}
                          aria-label={`${linkLabel}. ${t('opensInNewTab')}`}
                          className="break-all font-medium text-[#3D5BF6] underline-offset-2 hover:underline"
                        >
                          {linkLabel}
                        </a>
                      ) : row.flowUrl ? (
                        <span className="font-medium text-[#3D5BF6]">{flowText}</span>
                      ) : (
                        <span className="text-[#818B9C]">{t('emptyValue')}</span>
                      )}
                    </td>
                    <td className="min-w-[140px] px-3 py-4 align-middle">
                      <p className="text-[13px] font-medium text-[#0B0F0E]">{row.customerName || t('emptyValue')}</p>
                      {row.phone ? (
                        <p className="mt-0.5 text-[12px] leading-snug text-[#818B9C]">{formatPhoneDisplay(row.phone)}</p>
                      ) : null}
                    </td>
                    <td className="px-3 py-4 align-middle text-[13px] text-[#0B0F0E]">{row.region}</td>
                    <td className={`px-3 py-4 align-middle text-[13px] last:pr-4 md:last:pr-5 ${statusClass(kind)}`}>
                      {kind === 'unknown' && row.statusRaw ? row.statusRaw : statusLabel(kind, row.statusRaw)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <RequestsPagination
        page={page}
        pages={pages}
        isLoading={isLoading}
        t={t}
        onPrev={() => setPage((p) => Math.max(1, p - 1))}
        onNext={() => setPage((p) => Math.min(pages, p + 1))}
        onSelect={(p) => setPage(p)}
      />
    </div>
  );
}
