'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { loginWithPassword, registerUser, loginWithTelegram } from '@/lib/api';
import TelegramLoginButton from '@/components/TelegramLoginButton';
import { normalizeUzPhone } from '@/lib/phoneUtils';

export default function AuthModal({ isOpen, onClose, initialView = 'login' }) {
  const { t, language } = useLanguage();
  const { login, pendingProduct, setPendingProduct } = useAuth();
  const { addToCart } = useCart();
  const [view, setView] = useState(initialView);
  const [role, setRole] = useState('client');
  const [showPassword, setShowPassword] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizeUser = (raw) => ({
    id: raw?.id,
    name: raw?.fullName || raw?.name || '',
    phone: raw?.phone || '',
    username: raw?.telegramId || raw?.telegramUsername || '',
    role: raw?.role || 'client',
    image: raw?.image || '',
  });

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => setView(initialView), 0);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen, initialView]);

  // Telegram Login Handler
  const handleTelegramLogin = () => {
    setAuthError('');
    setView('telegram-wait');
  };

  if (!isOpen) return null;

  const inputStyles = "w-full px-4 py-2.5 rounded-xl border border-[#E4E9EE] bg-[#F9F9F9] focus:outline-none focus:border-[#3D5BF6] focus:ring-4 focus:ring-[#3D5BF6]/5 text-[13px] font-medium transition-all placeholder:text-[#BCC5D4]";
  const labelStyles = "block text-[11px] font-bold text-[#0B0F0E] uppercase tracking-[0.05em] mb-1.5 ml-1";

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-[#0B0F0E]/40 backdrop-blur-xs transition-opacity duration-300" 
        onClick={onClose}
      />

      <div className="relative w-full max-w-[420px] bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden animate-in fade-in zoom-in duration-300">
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 z-10 text-[#818B9C] hover:text-[#0B0F0E] transition-colors bg-gray-50 hover:bg-gray-100 p-1.5 rounded-full"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="p-8 md:p-10 max-h-[90vh] overflow-y-auto custom-scrollbar">
          {view === 'login' && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h1 className="text-2xl font-black text-[#0B0F0E] tracking-tight">{t('login')}</h1>
                <p className="text-[13px] text-[#818B9C] font-medium">{t('welcome')} {t('enterDetails')}</p>
              </div>

              <form className="space-y-4" onSubmit={(e) => {
                e.preventDefault();
                setAuthError('');
                setIsSubmitting(true);
                loginWithPassword({
                  phone: phoneNumber,
                  password,
                }).then((res) => {
                  const apiUser = res?.user;
                  const token = res?.accessToken;
                  if (!apiUser || !token) {
                    setAuthError(t('loginFailed'));
                    setIsSubmitting(false);
                    return;
                  }

                  if (apiUser.role !== role) {
                    setAuthError(t('roleMismatchError'));
                    setIsSubmitting(false);
                    return;
                  }

                  login(normalizeUser(apiUser), token);
                  if (pendingProduct) {
                    addToCart(pendingProduct);
                    setPendingProduct(null);
                  }
                  setIsSubmitting(false);
                }).catch(() => {
                  setAuthError(t('loginFailed'));
                  setIsSubmitting(false);
                });
              }}>
                <div>
                  <label className={labelStyles}>{t('phoneNumber')}</label>
                  <input
                    type="tel"
                    placeholder="+998 _ _ _ _ _ _ _ _ _"
                    className={inputStyles}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    autoComplete="tel"
                  />
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-1.5 px-1">
                    <label className="text-[11px] font-bold text-[#0B0F0E] uppercase tracking-[0.05em]">{t('password')}</label>
                    <button type="button" onClick={() => setView('forgot-password')} className="text-[11px] font-bold text-[#3D5BF6] hover:text-[#2e47c7] transition-colors">{t('forgotPassword')}</button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder={t('password')}
                      className={inputStyles}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#BCC5D4] hover:text-[#818B9C]"
                    >
                      {showPassword ? (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" /></svg>
                      )}
                    </button>
                  </div>
                </div>

                <div className="pt-1">
                  <label className={labelStyles}>{t('loginAs')}</label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-[#F9F9F9] rounded-xl border border-[#E4E9EE]">
                    <button
                      type="button"
                      onClick={() => setRole('client')}
                      className={`py-2 rounded-lg text-[12px] font-bold transition-all duration-200 ${role === 'client' ? 'bg-[#3D5BF6] text-white shadow-md shadow-blue-500/20' : 'text-[#818B9C] hover:text-[#0B0F0E]'}`}
                    >{t('buyer')}</button>
                    <button
                      type="button"
                      onClick={() => setRole('seller')}
                      className={`py-2 rounded-lg text-[12px] font-bold transition-all duration-200 ${role === 'seller' ? 'bg-[#3D5BF6] text-white shadow-md shadow-blue-500/20' : 'text-[#818B9C] hover:text-[#0B0F0E]'}`}
                    >{t('seller')}</button>
                  </div>
                </div>

                {authError && <p className="text-xs text-red-500 font-semibold">{authError}</p>}
                <button disabled={isSubmitting} className="w-full py-3.5 bg-[#3D5BF6] text-white font-black rounded-xl hover:bg-[#2e47c7] transition-all shadow-lg shadow-blue-500/20 text-sm active:scale-[0.98] disabled:opacity-60">
                  {isSubmitting ? `${t('login')}...` : t('login')}
                </button>
              </form>

              <div className="relative flex items-center justify-center py-1">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#E4E9EE]"></div></div>
                <span className="relative px-4 bg-white text-[10px] font-black text-[#BCC5D4] uppercase tracking-[0.2em]">{t('or')}</span>
              </div>

              <button 
                onClick={handleTelegramLogin}
                className="w-full py-3 border border-[#E4E9EE] bg-white font-bold rounded-xl text-[#0B0F0E] hover:bg-gray-50 transition-all flex items-center justify-center gap-3 text-[13px] active:scale-[0.98]"
              >
                <svg className="w-5 h-5 text-[#3D5BF6]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.11.02-1.93 1.23-5.46 3.62-.51.35-.98.52-1.4.51-.46-.01-1.35-.26-2.01-.48-.81-.27-1.45-.42-1.39-.89.03-.24.36-.49.99-.75 3.88-1.69 6.46-2.8 7.76-3.35 3.69-1.55 4.45-1.82 4.95-1.83.11 0 .36.03.52.16.13.1.17.24.19.34.02.07.03.22.02.34z" /></svg>
                {t('loginWithTelegram')}
              </button>

              <p className="text-center text-[13px] font-medium text-[#818B9C]">
                {t('noAccount')}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setView('register');
                  }}
                  className="text-[#3D5BF6] font-black hover:underline ml-1"
                >
                  {t('register')}
                </button>
              </p>
            </div>
          )}

          {view === 'register' && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h1 className="text-2xl font-black text-[#0B0F0E] tracking-tight">{t('register')}</h1>
                <p className="text-[13px] text-[#818B9C] font-medium leading-relaxed">{t('registerSubtitle')}</p>
              </div>

              <form className="space-y-3.5" onSubmit={(e) => {
                e.preventDefault();
                setAuthError('');
                const trimmedName = registerName.trim();
                const norm = normalizeUzPhone(registerPhone);
                if (!trimmedName || !norm) {
                  setAuthError(t('registerNameRequired'));
                  return;
                }
                if (!registerPassword) {
                  setAuthError(t('registerPasswordRequired'));
                  return;
                }
                if (registerPassword !== registerConfirmPassword) {
                  setAuthError(t('registerPasswordMismatch'));
                  return;
                }
                setIsSubmitting(true);
                registerUser({
                  phone: norm,
                  name: trimmedName,
                  role,
                  password: registerPassword,
                }).then((res) => {
                  const apiUser = res?.user;
                  const token = res?.accessToken;
                  if (!apiUser || !token) {
                    setAuthError(t('registerFailed'));
                    setIsSubmitting(false);
                    return;
                  }
                  if (apiUser.role !== role) {
                    setAuthError(t('roleMismatchError'));
                    setIsSubmitting(false);
                    return;
                  }
                  login(normalizeUser(apiUser), token);
                  if (pendingProduct) {
                    addToCart(pendingProduct);
                    setPendingProduct(null);
                  }
                  setIsSubmitting(false);
                }).catch((err) => {
                  setAuthError(err?.message || t('registerFailed'));
                  setIsSubmitting(false);
                });
              }}>
                <div>
                  <label className={labelStyles}>{t('name')}</label>
                  <input
                    type="text"
                    placeholder={t('fullName')}
                    className={inputStyles}
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    autoComplete="name"
                  />
                </div>
                <div>
                  <label className={labelStyles}>{t('phoneNumber')}</label>
                  <input
                    type="tel"
                    placeholder="+998901234567"
                    className={inputStyles}
                    value={registerPhone}
                    onChange={(e) => setRegisterPhone(e.target.value)}
                    autoComplete="tel"
                  />
                </div>
                <div>
                  <label className={labelStyles}>{t('password')}</label>
                  <input
                    type="password"
                    placeholder={t('password')}
                    className={inputStyles}
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                </div>
                <div>
                  <label className={labelStyles}>{t('confirmPassword')}</label>
                  <input
                    type="password"
                    placeholder={t('confirmPassword')}
                    className={inputStyles}
                    value={registerConfirmPassword}
                    onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                </div>
                <div>
                  <label className={labelStyles}>{language === 'uz' ? 'Kim sifatida kirmoqchisiz' : language === 'ru' ? 'Войти как' : 'Login as'}</label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-[#F9F9F9] rounded-xl border border-[#E4E9EE]">
                    <button type="button" onClick={() => setRole('client')} className={`py-2 rounded-lg text-[12px] font-bold transition-all ${role === 'client' ? 'bg-[#3D5BF6] text-white shadow-md shadow-blue-500/20' : 'text-[#818B9C]'}`}>{language === 'uz' ? 'Xaridor' : language === 'ru' ? 'Покупатель' : 'Buyer'}</button>
                    <button type="button" onClick={() => setRole('seller')} className={`py-2 rounded-lg text-[12px] font-bold transition-all ${role === 'seller' ? 'bg-[#3D5BF6] text-white shadow-md shadow-blue-500/20' : 'text-[#818B9C]'}`}>{language === 'uz' ? 'Sotuvchi' : language === 'ru' ? 'Продавец' : 'Seller'}</button>
                  </div>
                </div>
                <div className="pt-2">
                  {authError && <p className="text-xs text-red-500 font-semibold mb-2">{authError}</p>}
                  <button disabled={isSubmitting} className="w-full py-3.5 bg-[#3D5BF6] text-white font-black rounded-xl hover:bg-[#2e47c7] transition-all shadow-lg shadow-blue-500/20 text-sm active:scale-[0.98] disabled:opacity-60">
                    {isSubmitting ? `${t('register')}...` : t('register')}
                  </button>
                </div>
              </form>

              <div className="relative flex items-center justify-center py-1">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#E4E9EE]"></div></div>
                <span className="relative px-4 bg-white text-[10px] font-black text-[#BCC5D4] uppercase tracking-[0.2em]">{language === 'uz' ? 'Yoki' : language === 'ru' ? 'Или' : 'Or'}</span>
              </div>

              <button 
                onClick={handleTelegramLogin}
                className="w-full py-3 border border-[#E4E9EE] bg-white font-bold rounded-xl text-[#0B0F0E] hover:bg-gray-50 transition-all flex items-center justify-center gap-3 text-[13px] active:scale-[0.98]"
              >
                <svg className="w-5 h-5 text-[#3D5BF6]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.11.02-1.93 1.23-5.46 3.62-.51.35-.98.52-1.4.51-.46-.01-1.35-.26-2.01-.48-.81-.27-1.45-.42-1.39-.89.03-.24.36-.49.99-.75 3.88-1.69 6.46-2.8 7.76-3.35 3.69-1.55 4.45-1.82 4.95-1.83.11 0 .36.03.52.16.13.1.17.24.19.34.02.07.03.22.02.34z" /></svg>
                {language === 'uz' ? 'Telegram bilan kirish' : language === 'ru' ? 'Войти через Telegram' : 'Login with Telegram'}
              </button>

              <p className="text-center text-[13px] font-medium text-[#818B9C]">
                {t('haveAccount')} <button onClick={() => setView('login')} className="text-[#3D5BF6] font-black hover:underline ml-1">{t('login')}</button>
              </p>
            </div>
          )}

          {view === 'forgot-password' && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h1 className="text-2xl font-black text-[#0B0F0E] tracking-tight">{t('forgotPasswordTitle')}</h1>
                <p className="text-[13px] text-[#818B9C] font-medium leading-relaxed px-1">{t('forgotPasswordDesc')}</p>
              </div>
              <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setView('forgot-password-otp'); }}>
                <div>
                  <label className={labelStyles}>{t('phoneNumber')}</label>
                  <input 
                    type="tel" 
                    placeholder="+998 _ _ _ _ _ _ _ _ _" 
                    className={inputStyles} 
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                  />
                </div>
                <button type="submit" className="w-full py-4 bg-[#3D5BF6] text-white font-black rounded-xl hover:bg-[#2e47c7] transition-all shadow-lg shadow-blue-500/20 text-sm active:scale-[0.98]">{t('sendLink')}</button>
              </form>
              <button onClick={() => setView('login')} className="w-full text-sm font-bold text-[#818B9C] hover:text-[#0B0F0E] transition-colors">{t('backToLogin')}</button>
            </div>
          )}

          {view === 'forgot-password-otp' && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h1 className="text-2xl font-black text-[#0B0F0E] tracking-tight">{t('enterSmsCode')}</h1>
              </div>
              
              <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setView('forgot-password-reset'); }}>
                <div>
                  <label className={labelStyles}>{t('smsCode')}</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="- - - - - -" 
                      maxLength={6}
                      className={`${inputStyles} text-center tracking-[1em] font-black text-lg`}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                    />
                  </div>
                </div>
                <button type="submit" className="w-full py-4 bg-[#3D5BF6] text-white font-black rounded-xl hover:bg-[#2e47c7] transition-all shadow-lg shadow-blue-500/20 text-sm active:scale-[0.98]">{t('verify')}</button>
              </form>
              <button onClick={() => setView('forgot-password')} className="w-full text-sm font-bold text-[#818B9C] hover:text-[#0B0F0E] transition-colors">{t('resendCode')}</button>
            </div>
          )}

          {view === 'forgot-password-reset' && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h1 className="text-2xl font-black text-[#0B0F0E] tracking-tight">{t('newPassword')}</h1>
                <p className="text-[13px] text-[#818B9C] font-medium leading-relaxed px-1">{t('enterNewPassword')}</p>
              </div>
              
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setView('login'); }}>
                <div>
                  <label className={labelStyles}>{t('newPassword')}</label>
                  <input type="password" placeholder={t('password')} className={inputStyles} />
                </div>
                <div>
                  <label className={labelStyles}>{t('confirmPassword')}</label>
                  <input type="password" placeholder={t('password')} className={inputStyles} />
                </div>
                <button type="submit" className="w-full py-4 bg-[#3D5BF6] text-white font-black rounded-xl hover:bg-[#2e47c7] transition-all shadow-lg shadow-blue-500/20 text-sm active:scale-[0.98]">{t('savePassword')}</button>
              </form>
            </div>
          )}

          {view === 'telegram-wait' && (
            <div className="space-y-8 text-center py-4">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto animate-pulse">
                <svg className="w-10 h-10 text-[#3D5BF6]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.11.02-1.93 1.23-5.46 3.62-.51.35-.98.52-1.4.51-.46-.01-1.35-.26-2.01-.48-.81-.27-1.45-.42-1.39-.89.03-.24.36-.49.99-.75 3.88-1.69 6.46-2.8 7.76-3.35 3.69-1.55 4.45-1.82 4.95-1.83.11 0 .36.03.52.16.13.1.17.24.19.34.02.07.03.22.02.34z" /></svg>
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-black text-[#0B0F0E]">{t('waitingVerification')}</h2>
                <p className="text-[13px] text-[#818B9C] font-medium leading-relaxed">
                  {t('telegramWaitDesc')}
                </p>
              </div>
              <div className="flex justify-center">
                <TelegramLoginButton
                  botUsername="karvo_uz_bot"
                  onAuth={(user) => {
                    setAuthError('');
                    setIsSubmitting(true);
                    loginWithTelegram({ ...user, role })
                      .then((res) => {
                        const apiUser = res?.user;
                        const token = res?.accessToken;
                        if (!apiUser || !token) {
                          setAuthError(t('loginFailed'));
                          setIsSubmitting(false);
                          return;
                        }
                        login(normalizeUser(apiUser), token);
                        if (pendingProduct) {
                          addToCart(pendingProduct);
                          setPendingProduct(null);
                        }
                        setIsSubmitting(false);
                      })
                      .catch((err) => {
                        setAuthError(err?.message || t('loginFailed'));
                        setIsSubmitting(false);
                      });
                  }}
                />
              </div>
              <div className="flex justify-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#3D5BF6] animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-[#3D5BF6] animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-[#3D5BF6] animate-bounce"></div>
              </div>
              {authError && <p className="text-xs text-red-500 font-semibold">{authError}</p>}
              <button 
                onClick={() => setView('login')}
                className="text-sm font-bold text-[#3D5BF6] hover:underline"
              >
                {t('cancel')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
