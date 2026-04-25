'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import PriceFilter from '@/components/PriceFilter';

export default function CatalogSortFilter({
  sortLabels,
  categoryTitle,
  categoryLinks,
  viewAllLabel,
  viewAllHref,
  priceBasePath,
}) {
  const [open, setOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [selectedSort, setSelectedSort] = useState(sortLabels?.[2] || sortLabels?.[0] || '');

  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  return (
    <>
      <div className="flex items-center justify-between w-full gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setSortOpen((v) => !v)}
            className="h-8 px-3 rounded-lg border border-[#E4E9EE] bg-white text-[13px] text-[#0B0F0E] flex items-center gap-1.5"
          >
            <span>{selectedSort}</span>
            <svg className="w-3.5 h-3.5 text-[#818B9C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {sortOpen && (
            <div className="absolute top-full left-0 mt-1 w-[180px] rounded-xl bg-white border border-[#E4E9EE] shadow-lg py-1.5 z-20">
              {sortLabels.map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setSelectedSort(label);
                    setSortOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-[14px] ${
                    selectedSort === label ? 'text-[#0B0F0E] font-semibold' : 'text-[#4A5565]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-8 h-8 rounded-lg border border-[#E4E9EE] bg-white text-[#0B0F0E] grid place-items-center lg:hidden"
          aria-label="Open filters"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 6h16M7 12h10M10 18h4" />
          </svg>
        </button>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-[70] bg-black/35" onClick={() => setOpen(false)}>
          <div
            className="absolute right-3 top-[124px] w-[314px] max-w-[calc(100vw-24px)] bg-white rounded-2xl border border-[#E4E9EE] p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-2">
              <h3 className="text-[16px] font-semibold text-[#0B0F0E]">{categoryTitle}</h3>
              <div className="space-y-1">
                {categoryLinks.slice(0, 5).map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="flex items-center gap-2 text-[16px] py-1">
                    <span className={`w-4 h-4 rounded border grid place-items-center ${item.active ? 'bg-[#2F8CD6] border-[#2F8CD6]' : 'border-[#D7DEE8]'}`}>
                      {item.active && (
                        <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </span>
                    <span className="text-[#4A5565] leading-5">{item.label}</span>
                  </Link>
                ))}
              </div>
              <Link href={viewAllHref} onClick={() => setOpen(false)} className="inline-block text-[14px] text-[#2F8CD6]">
                {viewAllLabel}
              </Link>
            </div>

            <div className="mt-3 pt-3 border-t border-[#EAECEF]">
              <PriceFilter basePath={priceBasePath} embedded />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
