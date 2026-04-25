'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { updateMyProfile } from '@/lib/api';

const PROFILE_INFO_CACHE_KEY = 'karvo_profile_info';

export default function ProfileInfoPage() {
  const { t } = useLanguage();
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    dob: '',
    gender: 'male',
    username: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const readCachedProfileInfo = () => {
    try {
      const raw = localStorage.getItem(PROFILE_INFO_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      return {
        name: parsed.name || '',
        phone: parsed.phone || '',
        dob: parsed.dob || '',
        gender: parsed.gender || 'male',
        username: parsed.username || '',
      };
    } catch {
      return null;
    }
  };

  const writeCachedProfileInfo = (payload) => {
    try {
      localStorage.setItem(PROFILE_INFO_CACHE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore localStorage write errors.
    }
  };

  useEffect(() => {
    if (!user && typeof window === 'undefined') return;
    const timer = setTimeout(() => {
      const cached = typeof window !== 'undefined' ? readCachedProfileInfo() : null;
      setForm((prev) => ({
        ...prev,
        name: user?.name || cached?.name || '',
        phone: user?.phone || cached?.phone || '',
        dob: user?.dob || cached?.dob || '',
        gender: user?.gender || cached?.gender || 'male',
        username: user?.username || cached?.username || '',
      }));
    }, 0);
    return () => clearTimeout(timer);
  }, [user]);

  return (
    <form
      className="bg-white rounded-[16px] border border-[#E4E9EE] p-4 md:p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        const token = localStorage.getItem('karvo_token');
        if (!token) {
          setError(t('loginToAddToCart'));
          return;
        }
        setIsSaving(true);
        try {
          await updateMyProfile(token, {
            name: form.name || undefined,
            fullName: form.name || undefined,
            phone: form.phone || undefined,
            dob: form.dob || undefined,
            birthDate: form.dob || undefined,
            gender: form.gender || undefined,
            telegramUsername: form.username || undefined,
            telegramId: form.username || undefined,
            username: form.username || undefined,
          });
          const refreshed = await refreshUser();
          const finalForm = {
            name: form.name || refreshed?.name || '',
            phone: form.phone || refreshed?.phone || '',
            dob: form.dob || refreshed?.dob || '',
            gender: form.gender || refreshed?.gender || 'male',
            username: form.username || refreshed?.username || '',
          };
          writeCachedProfileInfo(finalForm);
          setForm(finalForm);
          setSuccess(t('profileInfoSavedSuccess'));
        } catch (err) {
          setError(err?.message || t('profileInfoSaveFailed'));
        } finally {
          setIsSaving(false);
        }
      }}
    >
      <h2 className="text-base md:text-lg font-bold text-[#0B0F0E] mb-4">{t('profileInfo')}</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 lg:gap-x-8 gap-y-5 md:gap-y-6">
        <div>
          <label className="block text-xs font-semibold text-[#0B0F0E] mb-1.5">{t('profileName')}</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            placeholder={t('fullName')}
            className="w-full h-10 px-3 bg-[#F9F9F9] rounded-md border border-[#E4E9EE] focus:outline-none focus:border-[#3D5BF6] text-sm text-[#0B0F0E]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B0F0E] mb-1.5">{t('profilePhone')}</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
            placeholder={t('phoneNumber')}
            className="w-full h-10 px-3 bg-[#F9F9F9] rounded-md border border-[#E4E9EE] focus:outline-none focus:border-[#3D5BF6] text-sm text-[#0B0F0E]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B0F0E] mb-1.5">{t('profileDob')}</label>
          <input
            type="date"
            value={form.dob}
            onChange={(e) => setForm((prev) => ({ ...prev, dob: e.target.value }))}
            className="w-full h-10 px-3 bg-[#F9F9F9] rounded-md border border-[#E4E9EE] focus:outline-none focus:border-[#3D5BF6] text-sm text-[#0B0F0E] cursor-text"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B0F0E] mb-1.5">{t('profileGender')}</label>
          <div className="flex gap-2">
            <label className="flex-1 cursor-pointer">
              <input
                type="radio"
                name="gender"
                value="male"
                className="peer sr-only"
                checked={form.gender === 'male'}
                onChange={() => setForm((prev) => ({ ...prev, gender: 'male' }))}
              />
              <div className="w-full h-10 flex items-center justify-center rounded-md bg-[#F9F9F9] text-[#0B0F0E] peer-checked:bg-[#3D5BF6] peer-checked:text-white font-semibold text-sm transition-colors">
                {t('profileMale')}
              </div>
            </label>
            <label className="flex-1 cursor-pointer relative">
              <input
                type="radio"
                name="gender"
                value="female"
                className="peer sr-only"
                checked={form.gender === 'female'}
                onChange={() => setForm((prev) => ({ ...prev, gender: 'female' }))}
              />
              <div className="w-full h-10 flex items-center justify-center rounded-md bg-[#F9F9F9] text-[#0B0F0E] peer-checked:bg-[#3D5BF6] peer-checked:text-white font-semibold text-sm transition-colors">
                {t('profileFemale')}
              </div>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B0F0E] mb-1.5">{t('profileUsername')}</label>
          <input
            type="text"
            value={form.username}
            onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
            placeholder="@username"
            className="w-full h-10 px-3 bg-[#F9F9F9] rounded-md border border-[#E4E9EE] focus:outline-none focus:border-[#3D5BF6] text-sm placeholder:text-[#BCC5D4]"
          />
        </div>
      </div>

      {(error || success) && (
        <p className={`mt-3 text-xs font-medium ${error ? 'text-[#E04124]' : 'text-[#1D9E34]'}`}>
          {error || success}
        </p>
      )}

      <div className="flex flex-col gap-2 mt-4">
        <button
          type="submit"
          disabled={isSaving}
          className="w-full h-10 bg-[#3D5BF6] text-white text-sm font-semibold rounded-lg hover:bg-[#2e47c7] transition-colors disabled:opacity-60"
        >
          {isSaving ? `${t('saveBtn')}...` : t('saveBtn')}
        </button>
        <button
          type="button"
          onClick={() => {
            setError('');
            setSuccess('');
            setForm((prev) => ({
              ...prev,
              name: '',
              dob: '',
              gender: 'male',
              username: '',
              // User talabiga ko'ra faqat telefon maydoni saqlanadi.
              phone: prev.phone,
            }));
          }}
          className="w-full h-10 bg-[#F3F4F6] text-[#313736] text-sm font-semibold rounded-lg hover:bg-[#E4E9EE] transition-colors"
        >
          {t('cancelBtn')}
        </button>
      </div>
    </form>
  );
}
