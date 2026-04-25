'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';

/** Slider chizig'i faqat 0…200 ming oralig'ini ko'rsatadi */
const SLIDER_MAX = 200000;

/** Qo'lda yozish uchun yuqori cheklov (noto'g'ri katta qiymatlar) */
const INPUT_CAP = 999999999;

const step = 10000;

function PriceFilterInner({ basePath, initialMin, initialMax, embedded = false }) {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const sliderRef = useRef(null);
  const minRef = useRef(initialMin);
  const maxRef = useRef(initialMax);

  const [min, setMin] = useState(initialMin);
  const [max, setMax] = useState(initialMax);
  const [isDragging, setIsDragging] = useState(null);

  useEffect(() => {
    minRef.current = min;
    maxRef.current = max;
  }, [min, max]);

  const applyFilter = useCallback(
    (newMin, newMax) => {
      let a = Math.min(Math.max(0, newMin), INPUT_CAP);
      let b = Math.min(Math.max(0, newMax), INPUT_CAP);
      if (b > 0 && a > b) {
        const tmp = a;
        a = b;
        b = tmp;
      }
      setMin(a);
      setMax(b);

      const params = new URLSearchParams(searchParams.toString());

      if (a > 0) params.set('minPrice', String(a));
      else params.delete('minPrice');

      if (b === 0) params.delete('maxPrice');
      else params.set('maxPrice', String(b));

      params.delete('page');

      router.push(`${basePath}?${params.toString()}`);
    },
    [router, searchParams, basePath]
  );

  const handlePointerMove = useCallback(
    (e) => {
      if (!isDragging || !sliderRef.current) return;

      const clientX = 'touches' in e && e.touches?.length ? e.touches[0].clientX : e.clientX;
      const rect = sliderRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const percentage = Math.min(Math.max(x / rect.width, 0), 1);

      const stepped = Math.round((percentage * SLIDER_MAX) / step) * step;

      if (isDragging === 'min') {
        const upper =
          maxRef.current === 0 ? SLIDER_MAX : Math.min(maxRef.current, SLIDER_MAX);
        const newMin = Math.min(Math.max(stepped, 0), upper);
        minRef.current = newMin;
        setMin(newMin);
      } else {
        let newMax = Math.min(SLIDER_MAX, Math.max(stepped, 0));
        if (minRef.current > newMax) {
          minRef.current = newMax;
          setMin(newMax);
        }
        maxRef.current = newMax;
        setMax(newMax);
      }
    },
    [isDragging]
  );

  const handlePointerUp = useCallback(() => {
    if (isDragging) {
      applyFilter(minRef.current, maxRef.current);
      setIsDragging(null);
    }
  }, [isDragging, applyFilter]);

  useEffect(() => {
    if (!isDragging) return;
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchend', handlePointerUp);
    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
    };
  }, [isDragging, handlePointerMove, handlePointerUp]);

  const minPercent = (Math.min(min, SLIDER_MAX) / SLIDER_MAX) * 100;
  const maxPercent = max === 0 || max > SLIDER_MAX ? 100 : (Math.min(max, SLIDER_MAX) / SLIDER_MAX) * 100;

  const handleManualMinChange = (val) => {
    const numericValue = val.replace(/[^0-9]/g, '');
    if (numericValue === '') {
      minRef.current = 0;
      setMin(0);
      return;
    }
    const value = Number(numericValue);
    const next = Math.min(value, INPUT_CAP);
    minRef.current = next;
    setMin(next);
  };

  const handleManualMaxChange = (val) => {
    const numericValue = val.replace(/[^0-9]/g, '');
    if (numericValue === '') {
      maxRef.current = 0;
      setMax(0);
      return;
    }
    const value = Number(numericValue);
    const next = Math.min(value, INPUT_CAP);
    maxRef.current = next;
    setMax(next);
  };

  const commitFromInputs = () => {
    applyFilter(minRef.current, maxRef.current);
  };

  return (
    <div className={embedded ? 'pt-6 border-t border-[#EAECEF]' : 'bg-white rounded-2xl border border-[#E4E9EE] p-6 shadow-sm'}>
      <h3 className="text-2xl font-bold text-[#0B0F0E] mb-4">{t('price')}</h3>

      <div className="space-y-5 min-w-0">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5 min-w-0">
            <label className="text-sm font-medium text-[#9AA3B2]">{t('minPrice')}</label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={min === 0 ? '' : min.toLocaleString()}
                onChange={(e) => handleManualMinChange(e.target.value)}
                onBlur={commitFromInputs}
                placeholder="0"
                className="w-full min-w-0 px-4 py-3 bg-[#F9F9F9] border border-[#E4E9EE] rounded-2xl text-base font-medium text-[#0B0F0E] focus:outline-none focus:border-[#3D5BF6] transition-colors"
              />
            </div>
          </div>
          <div className="space-y-1.5 min-w-0">
            <label className="text-sm font-medium text-[#9AA3B2]">{t('maxPrice')}</label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={max === 0 ? '' : max.toLocaleString()}
                onChange={(e) => handleManualMaxChange(e.target.value)}
                onBlur={commitFromInputs}
                placeholder="0"
                className="w-full min-w-0 px-4 py-3 bg-[#F9F9F9] border border-[#E4E9EE] rounded-2xl text-base font-medium text-[#0B0F0E] focus:outline-none focus:border-[#3D5BF6] transition-colors"
              />
            </div>
          </div>
        </div>

        <div className="relative h-1.5 bg-[#E9EDF3] rounded-full mx-1 mt-1" ref={sliderRef}>
          <div
            className="absolute h-full bg-[#3D5BF6] rounded-full"
            style={{ left: `${minPercent}%`, right: `${100 - maxPercent}%` }}
          />

          <div
            aria-label={t('minPrice')}
            tabIndex={0}
            onMouseDown={(e) => {
              e.preventDefault();
              setIsDragging('min');
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              setIsDragging('min');
            }}
            className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-[#3D5BF6] rounded-full cursor-grab active:cursor-grabbing transition-shadow hover:shadow-lg touch-none ${isDragging === 'min' ? 'shadow-blue-500/30' : ''}`}
            style={{ left: `${minPercent}%` }}
          />

          <div
            aria-label={t('maxPrice')}
            tabIndex={0}
            onMouseDown={(e) => {
              e.preventDefault();
              setIsDragging('max');
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              setIsDragging('max');
            }}
            className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-[#3D5BF6] rounded-full cursor-grab active:cursor-grabbing transition-shadow hover:shadow-lg touch-none ${isDragging === 'max' ? 'shadow-blue-500/30' : ''}`}
            style={{ left: `${maxPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function PriceFilter({ basePath = '/categories', embedded = false }) {
  const searchParams = useSearchParams();

  const urlMin = parseInt(searchParams.get('minPrice') ?? '', 10);
  const initialMin = !isNaN(urlMin) ? Math.min(Math.max(0, urlMin), INPUT_CAP) : 0;

  const rawMax = searchParams.get('maxPrice');
  let initialMax = 0;
  if (rawMax !== null && rawMax !== '') {
    const p = parseInt(rawMax, 10);
    if (!isNaN(p)) initialMax = Math.min(Math.max(0, p), INPUT_CAP);
  }

  return (
    <PriceFilterInner
      key={searchParams.toString()}
      basePath={basePath}
      initialMin={initialMin}
      initialMax={initialMax}
      embedded={embedded}
    />
  );
}
