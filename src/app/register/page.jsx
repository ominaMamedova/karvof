'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { registerUser, loginWithTelegram } from '@/lib/api';
import TelegramLoginButton from '@/components/TelegramLoginButton';
import { normalizeUzPhone } from '@/lib/phoneUtils';

export default function RegisterPage() {
  const [role, setRole] = useState('client');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { login } = useAuth();
  const { t } = useLanguage();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tgView, setTgView] = useState(false);

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-12 bg-gray-50/50">
      <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-10 relative">
        <button className="absolute top-6 right-6 text-gray-400 hover:text-gray-600">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h1 className="text-2xl font-bold text-[#0B0F0E] mb-2">{t('register')}</h1>
        <p className="text-sm text-[#818B9C] mb-8 leading-relaxed">{t('registerSubtitle')}</p>

        <form
          className="space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            setError('');

            const trimmedName = name.trim();
            const norm = normalizeUzPhone(phone);
            if (!trimmedName || !norm) {
              setError(t('registerNameRequired'));
              return;
            }
            if (!password) {
              setError(t('registerPasswordRequired'));
              return;
            }
            if (password !== confirmPassword) {
              setError(t('registerPasswordMismatch'));
              return;
            }

            setIsSubmitting(true);
            registerUser({
              name: trimmedName,
              phone: norm,
              role,
              password,
            })
              .then((res) => {
                const apiUser = res?.user;
                const token = res?.accessToken;
                if (!apiUser || !token) {
                  setError(t('registerFailed'));
                  setIsSubmitting(false);
                  return;
                }
                if (apiUser.role !== role) {
                  setError(t('roleMismatchError'));
                  setIsSubmitting(false);
                  return;
                }
                login({ name: apiUser.name || trimmedName, phone: apiUser.phone || norm, role: apiUser.role }, token);
                setIsSubmitting(false);
              })
              .catch((err) => {
                setError(err?.message || t('registerFailed'));
                setIsSubmitting(false);
              });
          }}
        >
          <div>
            <label className="block text-sm font-semibold text-[#0B0F0E] mb-2">{t('name')}</label>
            <input
              type="text"
              placeholder={t('fullName')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              className="w-full px-4 py-3.5 rounded-xl border border-[#E4E9EE] bg-[#F9F9F9] focus:outline-none focus:ring-2 focus:ring-[#3D5BF6]/20 focus:border-[#3D5BF6] transition-all placeholder:text-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0B0F0E] mb-2">{t('phoneNumber')}</label>
            <input
              type="tel"
              placeholder="+998901234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              className="w-full px-4 py-3.5 rounded-xl border border-[#E4E9EE] bg-[#F9F9F9] focus:outline-none focus:ring-2 focus:ring-[#3D5BF6]/20 focus:border-[#3D5BF6] transition-all placeholder:text-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0B0F0E] mb-2">{t('password')}</label>
            <input
              type="password"
              placeholder={t('password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full px-4 py-3.5 rounded-xl border border-[#E4E9EE] bg-[#F9F9F9] focus:outline-none focus:ring-2 focus:ring-[#3D5BF6]/20 focus:border-[#3D5BF6] transition-all placeholder:text-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0B0F0E] mb-2">{t('confirmPassword')}</label>
            <input
              type="password"
              placeholder={t('confirmPassword')}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full px-4 py-3.5 rounded-xl border border-[#E4E9EE] bg-[#F9F9F9] focus:outline-none focus:ring-2 focus:ring-[#3D5BF6]/20 focus:border-[#3D5BF6] transition-all placeholder:text-gray-400"
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#0B0F0E] mb-3">{t('loginAs')}</p>
            <div className="grid grid-cols-2 gap-3 p-1 bg-[#F9F9F9] rounded-xl border border-[#E4E9EE]">
              <button
                type="button"
                onClick={() => setRole('client')}
                className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                  role === 'client'
                    ? 'bg-[#3D5BF6] text-white shadow-sm'
                    : 'text-[#818B9C] hover:text-[#0B0F0E]'
                }`}
              >
                {t('buyer')}
              </button>
              <button
                type="button"
                onClick={() => setRole('seller')}
                className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                  role === 'seller'
                    ? 'bg-[#3D5BF6] text-white shadow-sm'
                    : 'text-[#818B9C] hover:text-[#0B0F0E]'
                }`}
              >
                {t('seller')}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-[#3D5BF6] text-white font-bold rounded-xl hover:bg-[#2e47c7] transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98] disabled:opacity-60"
          >
            {isSubmitting ? `${t('register')}...` : t('register')}
          </button>

          {error && <p className="text-xs text-red-500 font-semibold">{error}</p>}
        </form>

        <div className="mt-8 relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E4E9EE]"></div>
          </div>
          <span className="relative px-4 bg-white text-sm text-[#818B9C]">{t('or')}</span>
        </div>

        <button
          type="button"
          onClick={() => {
            setError('');
            setTgView((v) => !v);
          }}
          className="w-full mt-6 py-3.5 border border-[#E4E9EE] bg-white font-semibold rounded-xl text-[#0B0F0E] hover:bg-gray-50 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
        >
          <svg className="w-5 h-5 text-[#3D5BF6]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.11.02-1.93 1.23-5.46 3.62-.51.35-.98.52-1.4.51-.46-.01-1.35-.26-2.01-.48-.81-.27-1.45-.42-1.39-.89.03-.24.36-.49.99-.75 3.88-1.69 6.46-2.8 7.76-3.35 3.69-1.55 4.45-1.82 4.95-1.83.11 0 .36.03.52.16.13.1.17.24.19.34.02.07.03.22.02.34z" />
          </svg>
          {t('loginWithTelegram')}
        </button>
        {tgView && (
          <div className="mt-4 flex justify-center">
            <TelegramLoginButton
              botUsername="karvo_uz_bot"
              onAuth={(user) => {
                setError('');
                setIsSubmitting(true);
                loginWithTelegram({ ...user, role })
                  .then((res) => {
                    const apiUser = res?.user;
                    const token = res?.accessToken;
                    if (!apiUser || !token) {
                      setError(t('loginFailed'));
                      setIsSubmitting(false);
                      return;
                    }
                    login({ name: apiUser.name || name, phone: apiUser.phone || phone, role: apiUser.role }, token);
                    setIsSubmitting(false);
                  })
                  .catch((err) => {
                    setError(err?.message || t('loginFailed'));
                    setIsSubmitting(false);
                  });
              }}
            />
          </div>
        )}

        <p className="mt-8 text-center text-sm text-[#818B9C]">
          {t('haveAccount')}{' '}
          <Link href="/login" className="text-[#1D9E34] font-bold hover:underline">
            {t('login')}
          </Link>
        </p>
      </div>
    </div>
  );
}
