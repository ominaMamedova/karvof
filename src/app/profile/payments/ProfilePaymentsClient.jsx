'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getSellerTransactions } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import ProfilePaymentsSummaryCards from '@/components/ProfilePaymentsSummaryCards';

/** To'lovlar tarixi: haftalik davr yo'q (backendga yuborilmaydi) */
const PAYMENTS_PERIOD_VALUES = ['day', 'month', 'year'];

function parsePaymentRow(row, index) {
  const amount = Number(row.amount ?? row.sum ?? row.price ?? row.value ?? 0);
  const createdAt = row.createdAt ?? row.created_at ?? row.date ?? null;
  const account =
    row.accountMask ??
    row.account_mask ??
    row.maskedAccount ??
    row.masked_account ??
    row.cardMask ??
    row.card_mask ??
    row.accountNumber ??
    row.account ??
    '—';
  const message = (row.message ?? row.note ?? row.description ?? row.comment ?? '').toString().trim();
  const statusRaw = (row.status ?? row.state ?? '').toString().toLowerCase().trim();
  const id = row.id ?? row.uuid ?? `pay-${index}-${createdAt ?? index}`;
  return { id, amount, createdAt, account: String(account), message, statusRaw };
}

function statusKind(statusRaw) {
  if (!statusRaw) return 'unknown';
  if (['pending', 'processing', 'process', 'in_progress', 'in-progress', 'progress', 'new'].includes(statusRaw)) return 'pending';
  if (['completed', 'success', 'transferred', 'done', 'paid', 'successful', 'complete', 'отправлено'].includes(statusRaw)) return 'completed';
  if (['failed', 'rejected', 'cancelled', 'canceled', 'error', 'declined'].includes(statusRaw)) return 'failed';
  return 'unknown';
}

function formatPaymentDate(iso, langCode) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const loc = langCode === 'ru' ? 'ru-RU' : langCode === 'en' ? 'en-GB' : 'uz-UZ';
  return d.toLocaleDateString(loc, { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function PaymentPagination({ page, pages, isLoading, onPrev, onNext, onSelect, t }) {
  if (pages <= 1) return null;

  const showEllipsis = pages > 5;
  const pageButtons = showEllipsis
    ? [1, 2].filter((p) => p <= pages)
    : Array.from({ length: Math.min(pages, 5) }, (_, i) => i + 1);

  return (
    <div className="mt-6 flex flex-wrap items-center justify-end gap-1 sm:gap-2">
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

function PaymentsSuspenseFallback() {
  const { t } = useLanguage();
  return (
    <div className="rounded-[16px] border border-[#E4E9EE] bg-white p-8 text-center text-[13px] text-[#818B9C]">
      {t('loading')}
    </div>
  );
}

function ProfilePaymentsBridge() {
  const searchParams = useSearchParams();
  const raw = searchParams.get('period');
  const period = PAYMENTS_PERIOD_VALUES.includes(raw) ? raw : 'month';
  return <ProfilePaymentsContent key={period} period={period} />;
}

function ProfilePaymentsContent({ period }) {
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
      { key: 'date', label: t('date') },
      { key: 'account', label: t('sellerPaymentAccount') },
      { key: 'amount', label: t('sellerPaymentAmount') },
      { key: 'status', label: t('status') },
      { key: 'message', label: t('sellerPaymentMessage') },
    ],
    [t]
  );

  useEffect(() => {
    if (!token || !isSeller) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- pagination refetch
    setIsLoading(true);
    getSellerTransactions(token, { page, limit, period })
      .then((listRes) => {
        if (!active) return;
        const raw = listRes?.data || [];
        setRows(raw.map((r, i) => parsePaymentRow(r, i)));
        setPages(Math.max(1, Number(listRes?.pages) || 1));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, isSeller, page, period]);

  const statusLabel = (kind) => {
    if (kind === 'pending') return t('sellerPaymentStatusPending');
    if (kind === 'completed') return t('sellerPaymentStatusCompleted');
    if (kind === 'failed') return t('sellerPaymentStatusFailed');
    return '—';
  };

  const statusClass = (kind) => {
    if (kind === 'pending') return 'text-[#E68600] font-semibold';
    if (kind === 'completed') return 'text-[#16A34A] font-semibold';
    if (kind === 'failed') return 'text-[#DC2626] font-semibold';
    return 'text-[#818B9C]';
  };

  if (!isSeller) {
    return (
      <div className="rounded-[16px] border border-[#E4E9EE] bg-[#F9FAFB] p-6 text-center text-sm text-[#818B9C]">
        {t('sellerPaymentsBuyerHint')}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="md:hidden">
        <ProfilePaymentsSummaryCards
          className="mx-auto w-[327px] max-w-full !grid-cols-1 gap-2 !sm:grid-cols-1"
          itemClassName="h-[75px] w-[327px] max-w-full rounded-xl p-3"
        />
        <button
          type="button"
          className="mt-3 h-10 w-auto rounded-xl bg-[#3D5BF6] px-4 text-[13px] font-bold text-white shadow-sm transition hover:bg-[#2e47c7]"
        >
          {t('sellerWithdraw')}
        </button>
      </div>

      <div className="rounded-[16px] border border-[#E4E9EE] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)] md:p-4">
        <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="hidden text-[17px] font-bold leading-tight text-[#0B0F0E] md:block md:text-lg">{t('sellerPaymentHistory')}</h2>
          <button
            type="button"
            className="hidden h-10 w-auto shrink-0 rounded-xl bg-[#3D5BF6] px-6 text-[14px] font-bold text-white shadow-sm transition hover:bg-[#2e47c7] md:inline-flex md:items-center md:justify-center"
          >
            {t('sellerWithdraw')}
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#EEF1F5]">
          <table className="w-full min-w-[720px] text-left text-[12px] md:min-w-0 md:text-[13px]">
            <thead>
              <tr className="bg-[#F8FAFD]">
                {headerCols.map((col) => (
                  <th
                    key={col.key}
                    className="border-b border-[#EEF1F5] px-3 py-3 text-[11px] font-bold uppercase tracking-wide text-[#818B9C] first:pl-4 last:pr-4 md:first:pl-5 md:last:pr-5"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[13px] text-[#818B9C]">
                    {t('loading')}
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[13px] text-[#818B9C]">
                    {t('noData')}
                  </td>
                </tr>
              ) : (
                rows.map((row, idx) => {
                  const kind = statusKind(row.statusRaw);
                  return (
                    <tr
                      key={row.id}
                      className={`border-b border-[#EEF1F5] last:border-b-0 ${idx % 2 === 0 ? 'bg-white' : 'bg-[#FAFBFC]'}`}
                    >
                      <td className="px-3 py-3.5 align-middle text-[13px] tabular-nums text-[#0B0F0E] first:pl-4 last:pr-4 md:first:pl-5 md:last:pr-5 whitespace-nowrap">
                        {formatPaymentDate(row.createdAt, language)}
                      </td>
                      <td className="px-3 py-3.5 align-middle text-[13px] font-medium text-[#0B0F0E]">{row.account}</td>
                      <td className="px-3 py-3.5 align-middle text-[13px] font-bold tabular-nums text-[#0B0F0E] whitespace-nowrap">
                        {formatPrice(row.amount)} {t('currency')}
                      </td>
                      <td className={`px-3 py-3.5 align-middle text-[13px] ${statusClass(kind)}`}>
                        {kind === 'unknown' && row.statusRaw ? row.statusRaw : statusLabel(kind)}
                      </td>
                      <td className="max-w-[220px] px-3 py-3.5 align-middle text-[13px] text-[#818B9C] last:pr-4 md:last:pr-5">
                        <span className="line-clamp-2 break-words">{row.message ? row.message : '—'}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <PaymentPagination
          page={page}
          pages={pages}
          isLoading={isLoading}
          t={t}
          onPrev={() => setPage((p) => Math.max(1, p - 1))}
          onNext={() => setPage((p) => Math.min(pages, p + 1))}
          onSelect={(p) => setPage(p)}
        />
      </div>
    </div>
  );
}

export default function ProfilePaymentsClient() {
  return (
    <Suspense fallback={<PaymentsSuspenseFallback />}>
      <ProfilePaymentsBridge />
    </Suspense>
  );
}
