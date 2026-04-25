import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { API_BASE } from '@/lib/api';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#F7F7F7] mt-8 md:mt-14 flex flex-col">
      <div className="max-w-7xl max-md:max-w-[327px] mx-auto px-0 md:px-4 py-0 md:py-14 flex-1">
        <div className="bg-[#F7F7F7] md:bg-transparent px-0 md:px-0 py-6 md:py-0 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-10">
          {/* Brand and Description */}
          <div className="md:col-span-4 lg:col-span-5">
            <Link href="/" className="shrink-0 flex items-center mb-3 md:mb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src="/logo.png" 
                alt="KARVO Logo" 
                className="h-6 md:h-7 w-auto object-contain"
                onError={(e) => {
                  const target = e.target;
                  if (target.src.includes('/logo.png')) {
                    target.src = `${API_BASE}/logo.png`;
                  } else if (target.src.includes('logo.png')) {
                    target.src = `${API_BASE}/karvologo.png`;
                  } else if (target.src.includes('karvologo.png')) {
                    target.src = `${API_BASE}/karvologo.svg`;
                  } else if (target.src.includes('karvologo.svg')) {
                    target.src = '/karvologo.png';
                  } else {
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent && !parent.querySelector('.text-logo')) {
                      const span = document.createElement('span');
                      span.className = 'text-3xl md:text-4xl font-black text-[#3D5BF6] tracking-tighter text-logo select-none';
                      span.innerText = 'KARVO';
                      parent.appendChild(span);
                    }
                  }
                }}
              />
            </Link>
            <p className="text-[#0B0F0E] opacity-80 text-xs md:text-base leading-relaxed max-w-sm font-medium">
              {t('about')} {t('slogan')}
            </p>
          </div>

          {/* Links Section 1 */}
          <div className="grid grid-cols-2 gap-6 md:contents">
          <div className="md:col-span-3 lg:col-span-2">
            <h3 className="text-[#0B0F0E] font-black text-base md:text-lg mb-3 md:mb-4 tracking-tight">{t('about')}</h3>
            <ul className="space-y-2 md:space-y-3">
              <li>
                <Link href="/about" className="text-[#0B0F0E] opacity-80 hover:text-[#3D5BF6] transition-colors text-xs md:text-base font-medium">
                  {t('about')}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-[#0B0F0E] opacity-80 hover:text-[#3D5BF6] transition-colors text-xs md:text-base font-medium">
                  {t('faq')}
                </Link>
              </li>
              <li>
                <Link href="/offerta" className="text-[#0B0F0E] opacity-80 hover:text-[#3D5BF6] transition-colors text-xs md:text-base font-medium">
                  {t('offerta')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Links Section 2 - Contact */}
          <div className="md:col-span-5 lg:col-span-5">
            <h3 className="text-[#0B0F0E] font-black text-base md:text-lg mb-3 md:mb-4 tracking-tight">{t('contact')}</h3>
            <div className="space-y-3 md:space-y-4">
              <a href="tel:+998998427979" className="flex items-center gap-2 text-[#0B0F0E] opacity-80 font-bold text-xs md:text-lg hover:text-[#3D5BF6] transition-colors tracking-tight">
                <svg className="w-4 h-4 md:w-5 md:h-5 text-[#818B9C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                +998 99 842 79 79
              </a>
              <div className="flex flex-col gap-2 md:gap-3">
                <a href="https://t.me/Karvo_uz" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#0B0F0E] opacity-80 hover:text-[#3D5BF6] transition-colors text-xs md:text-base font-medium">
                  <span className="w-6 h-6 md:w-7 md:h-7 flex items-center justify-center bg-white rounded-lg shadow-sm text-[#818B9C] border border-[#E4E9EE]">
                    <svg className="w-3.5 h-3.5 md:w-4 md:h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.11.02-1.93 1.23-5.46 3.62-.51.35-.98.52-1.4.51-.46-.01-1.35-.26-2.01-.48-.81-.27-1.45-.42-1.39-.89.03-.24.36-.49.99-.75 3.88-1.69 6.46-2.8 7.76-3.35 3.69-1.55 4.45-1.82 4.95-1.83.11 0 .36.03.52.16.13.1.17.24.19.34.02.07.03.22.02.34z" />
                    </svg>
                  </span>
                  Karvo_uz
                </a>
                <a href="https://www.instagram.com/Karvo_uz" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#0B0F0E] opacity-80 hover:text-[#3D5BF6] transition-colors text-xs md:text-base font-medium">
                  <span className="w-6 h-6 md:w-7 md:h-7 flex items-center justify-center bg-white rounded-lg shadow-sm text-[#818B9C] border border-[#E4E9EE]">
                    <svg className="w-3.5 h-3.5 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </span>
                  Karvo_uz
                </a>
                <a href="https://www.google.com/maps/search/Toshkent,+Chilonzor,+Muqimiy" target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 text-[#0B0F0E] opacity-80 text-xs md:text-base font-medium mt-1 hover:text-[#3D5BF6] transition-colors">
                  <svg className="w-4 h-4 md:w-5 md:h-5 text-[#818B9C] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {t('address')}
                </a>
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar with separate background - The very bottom strip */}
      <div className="bg-[#F1F1F1] py-3 md:py-5">
        <div className="max-w-7xl max-md:max-w-[327px] mx-auto px-0 md:px-4 flex flex-col md:flex-row justify-between items-center gap-2 md:gap-3 text-xs md:text-base font-medium text-[#0B0F0E]">
          <p className="opacity-80 text-center md:text-left">© KARVO 2025. {t('rights')}.</p>
          <div className="flex flex-wrap gap-4 md:gap-5 justify-center md:justify-end items-center">
            <Link href="/terms" className="opacity-80 hover:text-[#3D5BF6] transition-colors">{t('terms')}</Link>
            <Link href="/privacy" className="opacity-80 hover:text-[#3D5BF6] transition-colors">{t('privacy')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
