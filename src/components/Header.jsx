'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import SearchBar from './SearchBar';
import MobileSearch from './MobileSearch';
import AuthModal from './AuthModal';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { API_BASE } from '@/lib/api';

export default function Header() {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const { cartCount } = useCart();
  const { language, changeLanguage, languages, t } = useLanguage();
  const { isLoggedIn, isAuthModalOpen, openAuthModal, closeAuthModal, logout, user } = useAuth();
  const hideCartForSeller = user?.role === 'seller';
  const isSeller = user?.role === 'seller';

  const currentLang = languages.find(l => l.code === language) || languages[0];
  const buyerMenuLinks = [
    { href: '/', label: t('home') },
    { href: '/categories', label: t('categories') },
    ...(!hideCartForSeller ? [{ href: '/cart', label: t('cart'), badge: cartCount > 0 ? String(cartCount) : undefined }] : []),
    { href: '/profile/orders', label: t('profileOrders') },
    { href: '/profile/addresses', label: t('profileAddressLabel') },
    { href: '/profile/info', label: t('profileInfo') },
    { href: '/profile/password', label: t('profilePassword') },
  ];

  const sellerMenuLinks = [
    { href: '/profile', label: t('sellerDashboard') },
    { href: '/profile/market', label: t('sellerMarket') },
    { href: '/profile/stream', label: t('sellerStream') },
    { href: '/profile/statistics', label: t('sellerStatistics') },
    { href: '/profile/payments', label: t('sellerPayments') },
    { href: '/profile/requests', label: t('sellerRequests') },
    { href: '/profile/contest', label: t('sellerContest') },
    { href: '/profile/target-api', label: t('sellerTargetApi') },
    { href: '/profile/info', label: t('profileInfo') },
    { href: '/profile/password', label: t('profilePassword') },
  ];

  const mobileMenuLinks = isSeller ? sellerMenuLinks : buyerMenuLinks;

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 bg-white border-b border-[#EDEFF2]">
        <div className="max-w-[1200px] mx-auto px-4 md:px-4">
          <div className="flex items-center justify-between h-12 md:h-16 gap-2 md:gap-4">
            {/* Logo */}
            <Link href="/" className="hidden md:flex shrink-0 items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src="/logo.png" 
                alt="KARVO Logo" 
                className="h-4 md:h-5 w-auto object-contain"
                onError={(e) => {
                  const target = e.target;
                  if (target.dataset.errorCount) {
                    const count = parseInt(target.dataset.errorCount);
                    if (count > 3) {
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent && !parent.querySelector('.text-logo')) {
                        const span = document.createElement('span');
                        span.className = 'text-2xl md:text-3xl font-black text-[#3D5BF6] tracking-tighter text-logo select-none';
                        span.innerText = 'KARVO';
                        parent.appendChild(span);
                      }
                      return;
                    }
                    target.dataset.errorCount = count + 1;
                  } else {
                    target.dataset.errorCount = 1;
                  }

                  if (target.src.includes('/logo.png')) {
                    target.src = `${API_BASE}/logo.png`;
                  } else if (target.src.includes('logo.png')) {
                    target.src = `${API_BASE}/karvologo.png`;
                  } else if (target.src.includes('karvologo.png') && !target.src.includes('svg')) {
                    target.src = `${API_BASE}/karvologo.svg`;
                  } else if (target.src.includes('karvologo.svg')) {
                    target.src = '/karvologo.png';
                  } else {
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent && !parent.querySelector('.text-logo')) {
                      const span = document.createElement('span');
                      span.className = 'text-2xl md:text-3xl font-black text-[#3D5BF6] tracking-tighter text-logo select-none';
                      span.innerText = 'KARVO';
                      parent.appendChild(span);
                    }
                  }
                }}
              />
            </Link>

            {/* Desktop: Search with Categories Selector */}
            <div className="hidden md:flex items-center flex-1 max-w-2xl">
              <SearchBar />
            </div>

            {/* Mobile inline search (Figma-like) */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen(true)}
              className="md:hidden flex-1 h-8 rounded-lg border border-[#E4E9EE] px-2.5 flex items-center gap-2 text-[#818B9C] text-xs"
            >
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="truncate text-left">{t('search')}</span>
            </button>

            {/* Right Actions (Language, Cart, Profile) */}
            <div className="flex items-center gap-0.5 md:gap-2">
              {/* Language Selector */}
              <div className="relative">
                <button
                  onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center gap-1 cursor-pointer group px-1.5 py-1 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <span className="text-[11px] md:text-sm font-semibold text-[#0B0F0E] opacity-90">{currentLang.label}</span>
                  <svg className={`w-3.5 h-3.5 text-gray-400 transition-transform ${isLangOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isLangOpen && (
                  <div className="absolute top-full right-0 mt-2 min-w-[7.5rem] bg-white rounded-2xl shadow-xl border border-[#E4E9EE] py-2 z-60 animate-in fade-in slide-in-from-top-2 duration-200">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          changeLanguage(lang.code);
                          setIsLangOpen(false);
                        }}
                        className={`w-full flex items-center justify-center px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-gray-50 ${
                          language === lang.code ? 'text-[#3D5BF6] bg-blue-50/50' : 'text-[#0B0F0E]'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Savatcha — sotuvchi kabinetida ko‘rinmaydi */}
              {!hideCartForSeller && (
                <Link
                  href="/cart"
                  className="hidden md:inline-flex p-1.5 md:p-2 rounded-lg hover:bg-gray-50 transition-colors relative text-[#0B0F0E] opacity-80"
                  aria-label={t('cart')}
                >
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  {cartCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#3D5BF6] text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-in zoom-in duration-300">
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}

              {/* Profile - Open Auth Modal */}
              {isLoggedIn && (
                <button
                  onClick={() => {
                    window.location.href = '/profile';
                  }}
                  className="hidden md:inline-flex p-1.5 md:p-2 rounded-lg hover:bg-gray-50 transition-colors text-[#0B0F0E] opacity-80 cursor-pointer"
                  aria-label={t('profile')}
                >
                  <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                    {user?.image ? (
                      <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    )}
                  </div>
                </button>
              )}

              {!isLoggedIn && (
                <button
                  type="button"
                  onClick={openAuthModal}
                  className="hidden md:inline-flex p-1.5 md:p-2 rounded-lg hover:bg-gray-50 transition-colors text-[#0B0F0E] opacity-80 cursor-pointer"
                  aria-label={t('login')}
                >
                  <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                </button>
              )}

              {/* Mobile: Search Toggle */}
              {!hideCartForSeller && (
                <Link
                  href="/cart"
                  className="md:hidden p-1.5 rounded-lg text-[#0B0F0E] opacity-80 relative"
                  aria-label={t('cart')}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  {cartCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#FE5A5A] text-white text-[9px] leading-4 text-center font-bold">
                      {cartCount > 9 ? '9+' : cartCount}
                    </span>
                  )}
                </Link>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden p-1.5 rounded-lg text-[#0B0F0E] opacity-80"
                aria-label="Open menu"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* Mobile Search Overlay */}
      {mobileSearchOpen && <MobileSearch onClose={() => setMobileSearchOpen(false)} />}

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[70] bg-black/35" onClick={() => setMobileMenuOpen(false)}>
          <aside
            className="h-full w-[296px] bg-white px-4 py-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="KARVO Logo" className="h-5 w-auto object-contain" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="w-8 h-8 rounded-full grid place-items-center text-[#818B9C]"
                aria-label="Close menu"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setMobileSearchOpen(true);
              }}
              className="w-full h-9 rounded-lg border border-[#E4E9EE] px-3 flex items-center gap-2 text-[#818B9C] text-sm mb-3"
            >
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="truncate">{t('search')}</span>
            </button>

            {isLoggedIn ? (
              <>
                <nav className="space-y-1">
                  {mobileMenuLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="h-10 px-2 rounded-lg flex items-center justify-between text-[14px] text-[#0B0F0E]"
                    >
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="min-w-5 h-5 px-1 rounded-full bg-[#F1F4F8] text-[#0B0F0E] text-[11px] leading-5 text-center font-semibold">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  ))}
                </nav>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsLogoutConfirmOpen(true);
                  }}
                  className="mt-2 h-10 px-2 rounded-lg flex items-center text-[14px] text-[#0B0F0E] opacity-80"
                >
                  {t('logout')}
                </button>
              </>
            ) : (
              <div className="mt-3 rounded-2xl border border-[#E4E9EE] bg-[#F8FAFD] p-4">
                <p className="text-[14px] font-semibold text-[#0B0F0E] leading-5">
                  {t('menuLoginRequiredTitle')}
                </p>
                <p className="text-[12px] text-[#818B9C] mt-1">
                  {t('menuLoginRequiredDesc')}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal();
                    }}
                    className="h-9 px-4 rounded-lg bg-[#3D5BF6] text-white text-[13px] font-semibold"
                  >
                    {t('login')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal();
                    }}
                    className="h-9 px-4 rounded-lg border border-[#D8E0EA] text-[#0B0F0E] text-[13px] font-semibold bg-white"
                  >
                    {t('register')}
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Auth Modal (Login/Register) */}
      <AuthModal isOpen={isAuthModalOpen} onClose={closeAuthModal} />

      {isLogoutConfirmOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setIsLogoutConfirmOpen(false)} />
          <div className="relative w-full max-w-sm bg-white rounded-xl border border-[#E4E9EE] shadow-xl p-4">
            <button
              onClick={() => setIsLogoutConfirmOpen(false)}
              className="absolute top-3 right-3 text-[#BCC5D4] hover:text-[#818B9C]"
              aria-label={t('cancel')}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <p className="text-sm font-semibold text-[#0B0F0E] mb-4">{t('logoutConfirmText')}</p>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  setIsLogoutConfirmOpen(false);
                  logout();
                }}
                className="px-4 h-9 rounded-md bg-[#F3F4F6] text-[#313736] text-sm font-semibold"
              >
                {t('logout')}
              </button>
              <button
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="px-4 h-9 rounded-md bg-[#3D5BF6] text-white text-sm font-semibold"
              >
                {t('cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
}
