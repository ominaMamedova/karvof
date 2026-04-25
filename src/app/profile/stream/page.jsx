'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { deleteReferralLink, getMyReferralLinks } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

export default function ProfileStreamPage() {
  const { token } = useAuth();
  const { t } = useLanguage();
  const [links, setLinks] = useState([]);
  const [page, setPage] = useState(1);
  const perPage = 4;
  const [toggles, setToggles] = useState({});
  const [deleteState, setDeleteState] = useState({ open: false, id: null, title: '', loading: false, error: '' });
  const [copyFeedback, setCopyFeedback] = useState({ id: null, type: '' });
  const copyFeedbackTimerRef = useRef(null);

  useEffect(() => {
    if (!token) return;
    getMyReferralLinks(token).then((list) => setLinks(Array.isArray(list) ? list : []));
  }, [token]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem('karvo_stream_toggles');
      const parsed = raw ? JSON.parse(raw) : {};
      if (parsed && typeof parsed === 'object') setToggles(parsed);
    } catch {}
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem('karvo_stream_toggles', JSON.stringify(toggles));
    } catch {}
  }, [toggles]);

  useEffect(() => () => {
    if (copyFeedbackTimerRef.current) {
      clearTimeout(copyFeedbackTimerRef.current);
    }
  }, []);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(links.length / perPage)), [links.length]);
  const safePage = Math.min(page, totalPages);
  useEffect(() => {
    if (safePage !== page) setPage(safePage);
  }, [page, safePage]);

  const visible = useMemo(() => {
    const start = (safePage - 1) * perPage;
    return links.slice(start, start + perPage);
  }, [links, safePage]);

  return (
    <div className="rounded-[16px] border border-[#E4E9EE] bg-white p-4 md:p-6">
      <h2 className="text-base md:text-lg font-bold text-[#0B0F0E] mb-4">{t('sellerMyLinks') || 'Mening havolalarim'}</h2>

      <div className="space-y-3">
        {visible.map((link) => {
          const product = link?.product || link?.productInfo || {};
          const title = link?.title || product?.name || '-';
          const benefit = Number(product?.commissionAmount) || 0;
          const image = product?.image || product?.images?.[0]?.url || product?.images?.[0] || null;
          const baseUrl = link?.link || (link?.code ? `${window.location.origin}/?ref=${encodeURIComponent(String(link.id))}` : '');
          const url =
            baseUrl && link?.id
              ? baseUrl.includes('ref=')
                ? baseUrl
                : `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}ref=${encodeURIComponent(String(link.id))}`
              : baseUrl;
          const discount = Number(link?.discountApplied) || 0;
          const hasDiscount = Number.isFinite(discount) && discount > 0;
          const t1 = toggles?.[link.id]?.anywhere ?? true;
          const t2 = toggles?.[link.id]?.noOperator ?? false;
          return (
            <div
              key={link.id || link.code || title}
              className="rounded-[16px] border border-[#EEF1F5] bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="h-20 w-20 shrink-0 rounded-xl bg-[#F8FAFD] border border-[#EEF1F5] overflow-hidden flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {image ? <img src={image} alt={title} className="w-full h-full object-contain" /> : <span className="text-xs text-[#818B9C]">KARVO</span>}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        if (!url) throw new Error('empty-url');
                        await navigator.clipboard.writeText(url);
                        setCopyFeedback({ id: link.id, type: 'success' });
                      } catch {
                        setCopyFeedback({ id: link.id, type: 'error' });
                      }
                      if (copyFeedbackTimerRef.current) clearTimeout(copyFeedbackTimerRef.current);
                      copyFeedbackTimerRef.current = setTimeout(() => {
                        setCopyFeedback({ id: null, type: '' });
                      }, 2000);
                    }}
                    className="h-10 w-10 rounded-xl border border-[#E4E9EE] bg-white text-[#0B0F0E] hover:bg-[#F8FAFD]"
                    title={t('copy') || 'Copy'}
                  >
                    <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h8m-8 4h8m-8 4h8M6 3h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="h-10 w-10 rounded-xl border border-[#E4E9EE] bg-white text-[#E04124] hover:bg-[#FFF4F4]"
                    title={t('delete') || 'Delete'}
                    onClick={() => setDeleteState({ open: true, id: link.id, title, loading: false, error: '' })}
                  >
                    <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7h6m2 0H7m2 0V5a2 2 0 012-2h2a2 2 0 012 2v2" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="mt-2 min-w-0">
                <p className="text-[13px] md:text-sm font-bold text-[#0B0F0E] leading-5 line-clamp-2">{title}</p>
                {benefit > 0 ? (
                  <p className="text-[12px] text-[#818B9C] mt-1.5">
                    {t('sellerBenefit') || 'Foyda'}: <span className="text-[#0B0F0E] font-semibold">{formatPrice(benefit)} {t('currency')}</span>
                  </p>
                ) : null}
              </div>

              <div className="mt-3 space-y-1.5 text-[12px] text-[#818B9C]">
                {copyFeedback.id === link.id ? (
                  <p className={`text-[12px] font-semibold ${copyFeedback.type === 'success' ? 'text-[#1D9E34]' : 'text-[#E04124]'}`}>
                    {copyFeedback.type === 'success'
                      ? (t('sellerTargetCopied') || 'Buferga nusxalandi')
                      : (t('registerFailed') || 'Xatolik yuz berdi')}
                  </p>
                ) : null}
                <div className="space-y-2">
                  <label className="flex items-center gap-2 select-none">
                    <input
                      type="checkbox"
                      checked={!!t1}
                      onChange={(e) => setToggles((s) => ({ ...s, [link.id]: { ...(s[link.id] || {}), anywhere: e.target.checked } }))}
                      className="w-4 h-4 accent-[#3D5BF6]"
                    />
                    <span className="text-[#818B9C]">{t('sellerStreamAnyRegion') || "So'rovlarni hududsiz qabul qilish"}</span>
                  </label>
                  <label className="flex items-center gap-2 select-none">
                    <input
                      type="checkbox"
                      checked={!!t2}
                      onChange={(e) => setToggles((s) => ({ ...s, [link.id]: { ...(s[link.id] || {}), noOperator: e.target.checked } }))}
                      className="w-4 h-4 accent-[#3D5BF6]"
                    />
                    <span className="text-[#818B9C]">{t('sellerStreamNoOperator') || 'Operatorsiz qabul qilish'}</span>
                  </label>
                </div>
                {hasDiscount ? (
                  <p className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-[4px] bg-[#19C37D]/15 border border-[#19C37D]/20" />
                    {t('sellerStreamDiscountLine') || 'Chegirma mavjud'}: <span className="text-[#0B0F0E] font-semibold">{formatPrice(discount)} {t('currency')}</span>
                  </p>
                ) : null}
                <p className="flex items-center gap-2 min-w-0">
                  <span className="w-3 h-3 rounded-[4px] bg-[#818B9C]/10 border border-[#818B9C]/20" />
                  <span className="shrink-0">{t('sellerStreamLink') || 'Havola'}:</span>
                  <a href={url} className="text-[#3D5BF6] font-semibold truncate" target="_blank" rel="noreferrer">
                    {url || '-'}
                  </a>
                </p>
              </div>
            </div>
          );
        })}

        {links.length === 0 ? (
          <p className="text-sm text-[#818B9C]">{t('noData') || "Ma'lumot topilmadi"}</p>
        ) : null}
      </div>

      {links.length > perPage ? (
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-9 px-3 rounded-xl border border-[#E4E9EE] bg-white text-[12px] font-bold text-[#0B0F0E] disabled:opacity-50"
          >
            {t('prev') || 'Prev'}
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(totalPages, 5) }).map((_, idx) => {
              const start = Math.max(1, Math.min(safePage - 2, totalPages - 4));
              const p = totalPages <= 5 ? idx + 1 : start + idx;
              const isActive = p === safePage;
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
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="h-9 px-3 rounded-xl border border-[#E4E9EE] bg-white text-[12px] font-bold text-[#0B0F0E] disabled:opacity-50"
          >
            {t('next') || 'Next'}
          </button>
        </div>
      ) : null}

      {deleteState.open && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => !deleteState.loading && setDeleteState({ open: false, id: null, title: '', loading: false, error: '' })} />
          <div className="relative w-full max-w-sm bg-white rounded-xl border border-[#E4E9EE] shadow-xl p-4">
            <button
              onClick={() => setDeleteState({ open: false, id: null, title: '', loading: false, error: '' })}
              disabled={deleteState.loading}
              className="absolute top-3 right-3 text-[#BCC5D4] hover:text-[#818B9C] disabled:opacity-60"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <p className="text-sm font-semibold text-[#0B0F0E] mb-2">{t('sellerDeleteStreamTitle') || "Oqimni o'chirish"}</p>
            <p className="text-[12px] text-[#818B9C] mb-4 line-clamp-2">{deleteState.title}</p>
            {deleteState.error ? <p className="text-xs text-red-500 font-semibold mb-3">{deleteState.error}</p> : null}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteState({ open: false, id: null, title: '', loading: false, error: '' })}
                disabled={deleteState.loading}
                className="px-4 h-9 rounded-md bg-[#F3F4F6] text-[#313736] text-sm font-semibold disabled:opacity-60"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                disabled={deleteState.loading || !deleteState.id || !token}
                onClick={async () => {
                  if (!token || !deleteState.id) return;
                  setDeleteState((s) => ({ ...s, loading: true, error: '' }));
                  try {
                    await deleteReferralLink(token, deleteState.id);
                    setLinks((prev) => prev.filter((l) => l?.id !== deleteState.id));
                    setDeleteState({ open: false, id: null, title: '', loading: false, error: '' });
                  } catch (e) {
                    setDeleteState((s) => ({ ...s, loading: false, error: e?.message || 'Error' }));
                  }
                }}
                className="px-4 h-9 rounded-md bg-[#E04124] text-white text-sm font-semibold disabled:opacity-60"
              >
                {t('delete') || 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
