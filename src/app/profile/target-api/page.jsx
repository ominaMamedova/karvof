'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  getSellerTargetApiDocumentation,
  getTargetApiDocumentation,
  getTargetOrderPostUrl,
} from '@/lib/api';
import { BRAND_FACEBOOK_URL, BRAND_TELEGRAM_URL } from '@/lib/brandUrls';

const INTEGRATION_LINKS = [
  { href: 'https://albato.ru', label: 'albato.ru' },
  { href: 'https://www.make.com', label: 'make.com' },
  { href: 'https://ifttt.com', label: 'ifttt.com' },
];

/** Bitta xaridor / bitta ariza uchun izchil namuna (rasmdagi tasodifiy raqamlar emas) */
const SAMPLE_BUYER_ONE = {
  client_full_name: 'Dilshod Toshmatov',
  customer_phone: '+998903344556',
  stream_id: '100501',
  region_id: '2',
  facebook_lead_id: '5000123456789012',
  facebook_add_id: '12020850123456789',
  facebook_form_id: '4718293847561023',
  facebook_campaign_id: '2200198877665544',
  fbclid: 'IwAR0aB1cD2eF3gH4iJ5kL6mN7oP8qR9sT0uV1wX2yZ3aB4cD5eF6gH7iJ8k',
  fbc: 'fb.1.1704067200000.AbCdEfGhIjKlMnOpQrStUvWxYz012345',
  fbp: 'fb.1.1704067200001.ZyXwVuTsRqPoNmLkJiHgFeDcBa0987654321',
  customer_ip: '188.113.200.44',
  customer_user_agent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
};

const DEFAULT_FIELDS = [
  { key: 'client_full_name', required: true, example: SAMPLE_BUYER_ONE.client_full_name },
  { key: 'customer_phone', required: true, example: SAMPLE_BUYER_ONE.customer_phone },
  { key: 'stream_id', required: true, example: SAMPLE_BUYER_ONE.stream_id },
  { key: 'region_id', required: false, example: SAMPLE_BUYER_ONE.region_id },
  { key: 'facebook_lead_id', required: false, example: SAMPLE_BUYER_ONE.facebook_lead_id },
  { key: 'facebook_add_id', required: false, example: SAMPLE_BUYER_ONE.facebook_add_id },
  { key: 'facebook_form_id', required: false, example: SAMPLE_BUYER_ONE.facebook_form_id },
  { key: 'facebook_campaign_id', required: false, example: SAMPLE_BUYER_ONE.facebook_campaign_id },
  { key: 'fbclid', required: false, example: SAMPLE_BUYER_ONE.fbclid },
  { key: 'fbc', required: false, example: SAMPLE_BUYER_ONE.fbc },
  { key: 'fbp', required: false, example: SAMPLE_BUYER_ONE.fbp },
  { key: 'customer_ip', required: false, example: SAMPLE_BUYER_ONE.customer_ip },
  { key: 'customer_user_agent', required: false, example: SAMPLE_BUYER_ONE.customer_user_agent },
];

const HEADERS_JSON = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

function buildSampleBody(fields) {
  const o = {};
  fields.forEach((f) => {
    const v = f.example;
    if (f.key === 'region_id') {
      const n = Number(v);
      o[f.key] = Number.isFinite(n) ? n : v;
    } else {
      o[f.key] = v;
    }
  });
  return o;
}

export default function ProfileTargetApiPage() {
  const { token, user } = useAuth();
  const { t } = useLanguage();
  const isSeller = user?.role === 'seller';

  const [remote, setRemote] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const [sellerDoc, publicDoc] = await Promise.all([
        token ? getSellerTargetApiDocumentation(token) : Promise.resolve(null),
        getTargetApiDocumentation(),
      ]);
      if (!active) return;
      setRemote(sellerDoc ?? publicDoc ?? null);
    })();
    return () => {
      active = false;
    };
  }, [token]);

  const postUrl = useMemo(() => {
    const r = remote;
    if (r && typeof r === 'object') {
      const u = r.postUrl ?? r.endpoint ?? r.url ?? r.targetUrl;
      if (typeof u === 'string' && u.startsWith('http')) return u.trim();
    }
    return getTargetOrderPostUrl();
  }, [remote]);

  const pageTitle = useMemo(() => {
    const r = remote;
    if (r && typeof r === 'object' && typeof r.pageTitle === 'string' && r.pageTitle.trim()) {
      return r.pageTitle.trim();
    }
    return null;
  }, [remote]);

  const introParagraphs = useMemo(() => {
    const r = remote;
    if (r && typeof r === 'object' && Array.isArray(r.introduction) && r.introduction.length > 0) {
      return r.introduction.filter((x) => typeof x === 'string' && x.trim());
    }
    return null;
  }, [remote]);

  const usesBuiltInBodyDocs = useMemo(() => {
    const r = remote;
    return !(r && typeof r === 'object' && Array.isArray(r.bodyFields) && r.bodyFields.length > 0);
  }, [remote]);

  const fieldRows = useMemo(() => {
    const r = remote;
    if (r && typeof r === 'object' && Array.isArray(r.bodyFields) && r.bodyFields.length > 0) {
      return r.bodyFields.map((row) => ({
        key: String(row.key ?? row.name ?? row.field ?? ''),
        required: Boolean(row.required ?? row.isRequired),
        example: row.example != null ? String(row.example) : '—',
        description: typeof row.description === 'string' ? row.description : null,
      })).filter((row) => row.key);
    }
    return DEFAULT_FIELDS.map((f) => ({
      key: f.key,
      required: f.required,
      example: f.example,
      description: null,
    }));
  }, [remote]);

  const sampleBody = useMemo(() => buildSampleBody(fieldRows), [fieldRows]);

  const copyText = useCallback(async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 2200);
    } catch {
      setCopiedKey(null);
    }
  }, []);

  if (!isSeller) {
    return (
      <div className="rounded-[16px] border border-[#E4E9EE] bg-[#F9FAFB] p-6 text-center text-sm text-[#818B9C]">
        {t('sellerRequestsBuyerHint')}
      </div>
    );
  }

  return (
    <div className="rounded-[16px] border border-[#E4E9EE] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-6 md:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-start">
        <a
          href={BRAND_TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#E4E9EE] bg-[#F3F7FF] px-4 text-[13px] font-bold text-[#0B0F0E] transition hover:border-[#3D5BF6] hover:bg-white sm:h-10 sm:w-auto"
        >
          <svg className="h-5 w-5 text-[#229ED9]" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.11.02-1.93 1.23-5.46 3.62-.51.35-.98.52-1.4.51-.46-.01-1.35-.26-2.01-.48-.81-.27-1.45-.42-1.39-.89.03-.24.36-.49.99-.75 3.88-1.69 6.46-2.8 7.76-3.35 3.69-1.55 4.45-1.82 4.95-1.83.11 0 .36.03.52.16.13.1.17.24.19.34.02.07.03.22.02.34z" />
          </svg>
          {t('sellerTargetBtnTelegram')}
        </a>
        <a
          href={BRAND_FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#E4E9EE] bg-[#F3F7FF] px-4 text-[13px] font-bold text-[#0B0F0E] transition hover:border-[#3D5BF6] hover:bg-white sm:h-10 sm:w-auto"
        >
          <svg className="h-5 w-5 text-[#1877F2]" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
          {t('sellerTargetBtnFacebook')}
        </a>
      </div>

      <h2 className="mt-6 text-lg font-black text-[#0B0F0E] md:text-xl">
          {pageTitle ?? t('sellerTargetPageTitle')}
        </h2>
        <h3 className="mt-4 text-[15px] font-bold text-[#0B0F0E] md:text-base">{t('sellerTargetWhatHeading')}</h3>

        <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-[#313736] md:text-[14px]">
          {introParagraphs ? (
            introParagraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))
          ) : (
            <>
              <p>{t('sellerTargetIntroP1')}</p>
              <p>{t('sellerTargetIntroP2')}</p>
              <p>
                {t('sellerTargetIntroP3')}{' '}
                {INTEGRATION_LINKS.map((link, i) => (
                  <span key={link.href}>
                    {i > 0 ? ', ' : ''}
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#3D5BF6] underline-offset-2 hover:underline"
                    >
                      {link.label}
                    </a>
                  </span>
                ))}
                .
              </p>
            </>
          )}
        </div>

        <div className="mt-8 border-t border-[#EEF1F5] pt-8">
          <h3 className="text-[15px] font-bold text-[#0B0F0E] md:text-base">{t('sellerTargetTechTitle')}</h3>
          <p className="mt-2 text-[13px] leading-relaxed text-[#313736] md:text-[14px]">{t('sellerTargetTechLead')}</p>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="min-w-0 flex-1 rounded-xl border border-[#EEF1F5] bg-[#F8FAFD] px-3 py-2.5 font-mono text-[11px] text-[#0B0F0E] sm:text-xs">
              <span className="font-sans font-bold text-[#818B9C]">POST </span>
              <span className="break-all">{postUrl}</span>
            </div>
            <button
              type="button"
              onClick={() => copyText('url', postUrl)}
              className="h-10 shrink-0 rounded-xl border border-[#E4E9EE] bg-white px-4 text-[12px] font-bold text-[#3D5BF6] transition hover:bg-[#F8FAFD]"
            >
              {copiedKey === 'url' ? t('sellerTargetCopied') : t('sellerTargetCopyUrl')}
            </button>
          </div>

          <div className="mt-6">
            <h4 className="text-[13px] font-bold uppercase tracking-wide text-[#818B9C]">{t('sellerTargetHeadersTitle')}</h4>
            <div className="mt-2 overflow-x-auto rounded-xl border border-[#EEF1F5]">
              <table className="w-full min-w-[280px] text-left text-[12px] md:text-[13px]">
                <thead>
                  <tr className="bg-[#F8FAFD]">
                    <th className="border-b border-[#EEF1F5] px-3 py-2.5 font-bold text-[#0B0F0E]">Key</th>
                    <th className="border-b border-[#EEF1F5] px-3 py-2.5 font-bold text-[#0B0F0E]">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(HEADERS_JSON).map(([k, v]) => (
                    <tr key={k} className="border-b border-[#EEF1F5] last:border-b-0">
                      <td className="px-3 py-2 font-mono text-[#0B0F0E]">{k}</td>
                      <td className="px-3 py-2 font-mono text-[#313736]">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={() => copyText('headers', JSON.stringify(HEADERS_JSON, null, 2))}
              className="mt-2 h-9 rounded-lg border border-[#E4E9EE] bg-white px-3 text-[12px] font-semibold text-[#3D5BF6] hover:bg-[#F8FAFD]"
            >
              {copiedKey === 'headers' ? t('sellerTargetCopied') : t('sellerTargetCopyHeaders')}
            </button>
          </div>

          <div className="mt-8">
            <h4 className="text-[13px] font-bold uppercase tracking-wide text-[#818B9C]">{t('sellerTargetBodyTitle')}</h4>
            {usesBuiltInBodyDocs ? (
              <p className="mt-1 max-w-[52rem] text-[12px] leading-relaxed text-[#818B9C] md:text-[13px]">
                {t('sellerTargetBodySampleNote')}
              </p>
            ) : null}
            <div className="mt-2 -mx-1 overflow-x-auto px-1 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[640px] text-left text-[11px] sm:text-[12px] md:text-[13px]">
                <thead>
                  <tr className="bg-[#F8FAFD]">
                    <th className="border-b border-[#EEF1F5] px-2 py-3 font-bold uppercase tracking-wide text-[#0B0F0E] md:px-3">
                      {t('sellerTargetTableField')}
                    </th>
                    <th className="border-b border-[#EEF1F5] px-2 py-3 font-bold uppercase tracking-wide text-[#0B0F0E] md:px-3">
                      {t('sellerTargetTableDesc')}
                    </th>
                    <th className="border-b border-[#EEF1F5] px-2 py-3 font-bold uppercase tracking-wide text-[#0B0F0E] md:px-3">
                      {t('sellerTargetTableExample')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {fieldRows.map((row, idx) => {
                    const desc =
                      row.description ?? t(`sellerTargetD_${row.key}`) ?? row.key;
                    return (
                      <tr
                        key={`${row.key}-${idx}`}
                        className={`border-b border-[#EEF1F5] last:border-b-0 ${idx % 2 === 0 ? 'bg-white' : 'bg-[#FAFBFC]'}`}
                      >
                        <td className="px-2 py-3 align-top font-mono text-[11px] text-[#0B0F0E] sm:px-3 sm:text-[12px]">
                          {row.key}
                          {row.required ? (
                            <span className="ml-1 text-[#E68600]" title={t('sellerTargetRequired')}>
                              *
                            </span>
                          ) : null}
                        </td>
                        <td className="max-w-[220px] px-2 py-3 align-top text-[#313736] sm:px-3">{desc}</td>
                        <td className="px-2 py-3 align-top font-mono text-[11px] text-[#0B0F0E] sm:px-3 sm:text-[12px]">
                          <span className="break-all">{row.example}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={() => copyText('json', JSON.stringify(sampleBody, null, 2))}
              className="mt-3 h-9 rounded-lg border border-[#E4E9EE] bg-white px-3 text-[12px] font-semibold text-[#3D5BF6] hover:bg-[#F8FAFD]"
            >
              {copiedKey === 'json' ? t('sellerTargetCopied') : t('sellerTargetCopySample')}
            </button>
          </div>

          <p className="mt-6 text-[11px] leading-relaxed text-[#818B9C] sm:text-[12px]">{t('sellerTargetApiDesc')}</p>
        </div>
    </div>
  );
}
