'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';

const PLACEHOLDER_IMG = 'https://placehold.co/1600x600/f9f9f9/3d5bf6?text=Karvo+Banner';

export default function BannerSlider({ banners = [] }) {
  const originalBanners = banners && banners.length > 0 ? banners : [
    { id: 'm1', image: 'https://placehold.co/1600x600/f9f9f9/3d5bf6?text=Karvo+Banner+1', link: '/categories' },
    { id: 'm2', image: 'https://placehold.co/1600x600/3d5bf6/ffffff?text=Karvo+Banner+2', link: '/categories' },
    { id: 'm3', image: 'https://placehold.co/1600x600/0b0f0e/ffffff?text=Karvo+Banner+3', link: '/categories' },
  ];

  // Infinite loop logic: Clone last to start and first to end
  const bannerList = [
    originalBanners[originalBanners.length - 1],
    ...originalBanners,
    originalBanners[0]
  ];

  const [current, setCurrent] = useState(1); // Start from the first real banner
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  const handleTransitionEnd = useCallback(() => {
    if (current === 0) {
      setIsTransitioning(false);
      setCurrent(originalBanners.length);
    } else if (current === originalBanners.length + 1) {
      setIsTransitioning(false);
      setCurrent(1);
    }
  }, [current, originalBanners.length]);

  useEffect(() => {
    if (!isTransitioning) {
      // Force a reflow and then re-enable transition
      const timeout = setTimeout(() => {
        setIsTransitioning(true);
      }, 50);
      return () => clearTimeout(timeout);
    }
  }, [isTransitioning]);

  const nextSlide = useCallback(() => {
    if (!isTransitioning) return;
    setCurrent((prev) => prev + 1);
  }, [isTransitioning]);

  const prevSlide = () => {
    if (!isTransitioning) return;
    setCurrent((prev) => prev - 1);
  };

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    if (originalBanners.length <= 1) return;
    stopTimer();
    timerRef.current = setInterval(nextSlide, 7000); // Slower: 7 seconds
  }, [nextSlide, originalBanners.length, stopTimer]);

  useEffect(() => {
    if (!isPaused) {
      startTimer();
    } else {
      stopTimer();
    }
    return () => stopTimer();
  }, [isPaused, startTimer, stopTimer]);

  if (!originalBanners.length) return null;

  return (
    <div 
      className="relative w-full max-w-[327px] mx-auto md:max-w-none rounded-[16px] md:rounded-[40px] overflow-hidden h-[320px] md:h-auto md:aspect-25/9 bg-gray-100 group shadow-lg border border-[#E4E9EE]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Slides Container */}
      <div 
        className={`w-full h-full flex ${isTransitioning ? 'transition-transform duration-1000 ease-in-out' : ''}`}
        style={{ transform: `translateX(-${current * 100}%)` }}
        onTransitionEnd={handleTransitionEnd}
      >
        {bannerList.map((banner, index) => (
          <div
            key={`${banner.id || index}-${index}`}
            className="w-full h-full shrink-0 relative"
          >
            <Link href={banner.link || '/categories'} className="block w-full h-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={banner.image || PLACEHOLDER_IMG}
                alt={banner.title || `Banner ${index}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = PLACEHOLDER_IMG;
                }}
              />
            </Link>
          </div>
        ))}
      </div>

      {/* Navigation Arrows: Shaffof backround bilan */}
      {originalBanners.length > 1 && (
        <>
          <button 
            onClick={(e) => { e.preventDefault(); prevSlide(); }}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 md:w-14 md:h-14 bg-white/10 backdrop-blur-sm rounded-full text-white flex items-center justify-center hover:bg-[#3D5BF6]/80 transition-all border border-white/10 shadow-xl active:scale-90"
            aria-label="Oldingi"
          >
            <svg className="w-6 h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button 
            onClick={(e) => { e.preventDefault(); nextSlide(); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 md:w-14 md:h-14 bg-white/10 backdrop-blur-sm rounded-full text-white flex items-center justify-center hover:bg-[#3D5BF6]/80 transition-all border border-white/10 shadow-xl active:scale-90"
            aria-label="Keyingi"
          >
            <svg className="w-6 h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Dots Indicator: Dumaloqchalar kichraytirildi */}
      {originalBanners.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-30 px-3 py-1.5 bg-black/5 backdrop-blur-sm rounded-full">
          {originalBanners.map((_, index) => {
            const actualIndex = index + 1;
            const isActive = current === actualIndex || 
                            (current === 0 && actualIndex === originalBanners.length) ||
                            (current === originalBanners.length + 1 && actualIndex === 1);
            return (
              <button
                key={index}
                onClick={() => {
                  setIsTransitioning(true);
                  setCurrent(actualIndex);
                }}
                className={`transition-all duration-500 rounded-full ${
                  isActive 
                    ? 'bg-white w-6 h-1.5' 
                    : 'bg-white/40 hover:bg-white/60 w-1.5 h-1.5'
                }`}
                aria-label={`Slayd ${index + 1}`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
