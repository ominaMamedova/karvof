'use client';

import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { changeMyPassword } from '@/lib/api';

export default function PasswordPage() {
  const { t } = useLanguage();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const resetForm = () => {
    setOldPassword('');
    setNewPassword('');
    setRepeatPassword('');
  };

  return (
    <div className="bg-white rounded-[16px] border border-[#E4E9EE] p-4 md:p-6">
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setError('');
          setSuccess('');

          const token = localStorage.getItem('karvo_token');
          if (!token) {
            setError(t('loginToAddToCart'));
            return;
          }
          if (!oldPassword.trim() || !newPassword.trim() || !repeatPassword.trim()) {
            setError(t('fillAllFields'));
            return;
          }
          if (newPassword.length < 6) {
            setError(t('passwordMinLength'));
            return;
          }
          if (newPassword !== repeatPassword) {
            setError(t('registerPasswordMismatch'));
            return;
          }

          setIsSaving(true);
          try {
            await changeMyPassword(token, {
              oldPassword,
              currentPassword: oldPassword,
              newPassword,
              confirmPassword: repeatPassword,
            });
            setSuccess(t('passwordChangedSuccess'));
            resetForm();
          } catch (err) {
            setError(err?.message || t('passwordChangeFailed'));
          } finally {
            setIsSaving(false);
          }
        }}
      >
        <h2 className="text-base md:text-lg font-bold text-[#0B0F0E]">{t('profilePassword')}</h2>

        {/* Accessibility: password forms should include a username field */}
        <input
          type="text"
          name="username"
          autoComplete="username"
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          defaultValue=""
          readOnly
        />
        
        <div>
          <label className="block text-xs font-semibold text-[#0B0F0E] mb-1.5">{t('oldPassword')}</label>
          <input
            type="password"
            placeholder={t('oldPassword')}
            autoComplete="current-password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className="w-full h-10 px-3 bg-[#F9F9F9] rounded-md border border-[#E4E9EE] focus:outline-none focus:border-[#3D5BF6] text-sm placeholder:text-[#BCC5D4]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B0F0E] mb-1.5">{t('sidebarNewPassword')}</label>
          <input
            type="password"
            placeholder={t('sidebarNewPassword')}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full h-10 px-3 bg-[#F9F9F9] rounded-md border border-[#E4E9EE] focus:outline-none focus:border-[#3D5BF6] text-sm placeholder:text-[#BCC5D4]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B0F0E] mb-1.5">{t('repeatPassword')}</label>
          <input
            type="password"
            placeholder={t('repeatPassword')}
            autoComplete="new-password"
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
            className="w-full h-10 px-3 bg-[#F9F9F9] rounded-md border border-[#E4E9EE] focus:outline-none focus:border-[#3D5BF6] text-sm placeholder:text-[#BCC5D4]"
          />
        </div>

        {(error || success) && (
          <p className={`text-xs font-medium ${error ? 'text-[#E04124]' : 'text-[#1D9E34]'}`}>
            {error || success}
          </p>
        )}

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="submit"
            className="w-full h-10 bg-[#3D5BF6] text-white text-sm font-semibold rounded-lg hover:bg-[#2e47c7] transition-colors disabled:opacity-60"
            disabled={isSaving}
          >
            {isSaving ? `${t('saveBtn')}...` : t('saveBtn')}
          </button>
          <button
            type="button"
            onClick={() => {
              setError('');
              setSuccess('');
              resetForm();
            }}
            className="w-full h-10 bg-[#F3F4F6] text-[#313736] text-sm font-semibold rounded-lg hover:bg-[#E4E9EE] transition-colors"
          >
            {t('cancelBtn')}
          </button>
        </div>
      </form>
    </div>
  );
}
