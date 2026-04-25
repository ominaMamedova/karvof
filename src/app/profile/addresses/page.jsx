'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { createClientAddress, getAddressRegions, getClientAddresses, updateClientAddress } from '@/lib/api';

export default function AddressesPage() {
  const { t, language } = useLanguage();
  const [addresses, setAddresses] = useState([]);
  const [regions, setRegions] = useState([]);
  const [regionId, setRegionId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [street, setStreet] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);

  useEffect(() => {
    const mapAddresses = (list) =>
      list.map((item, idx) => ({
        id: item.id || idx + 1,
        regionId: item.regionId || item.region?.id || item.region?.regionId || '',
        districtId: item.districtId || item.district?.id || item.district?.districtId || '',
        region: item.region || item.regionName || item.city || t('regionTashkent'),
        district: item.district || item.districtName || '',
        street: item.street || item.address || '',
        zip: item.zipCode || item.postalCode || '',
        isDefault: Boolean(item.isDefault || item.isPrimary),
      }));

    const loadAddresses = async () => {
      const token = localStorage.getItem('karvo_token');
      if (!token) return;
      const list = await getClientAddresses(token);
      const mapped = mapAddresses(list);
      setAddresses(mapped);
      setIsFormOpen(mapped.length === 0);
    };

    const loadRegions = async () => {
      const list = await getAddressRegions(language);
      setRegions(list);
      const firstRegion = list[0];
      if (firstRegion?.id) {
        setRegionId(String(firstRegion.id));
        setDistrictId(firstRegion.districts?.[0] ? String(firstRegion.districts[0].id) : '');
      } else {
        setRegionId('');
        setDistrictId('');
      }
    };

    loadAddresses();
    loadRegions();
  }, [language, t]);

  const selectedRegion =
    regions.find((item) => String(item.id) === String(regionId)) || null;
  const districts = selectedRegion?.districts || [];

  const resetForm = () => {
    setEditingAddressId(null);
    setStreet('');
    setPostalCode('');
    if (regions[0]?.id) {
      setRegionId(String(regions[0].id));
      setDistrictId(regions[0].districts?.[0] ? String(regions[0].districts[0].id) : '');
    } else {
      setRegionId('');
      setDistrictId('');
    }
  };

  const saveAddress = async () => {
    setError('');
    setSuccess('');
    const token = localStorage.getItem('karvo_token');
    if (!token) {
      setError(t('loginToAddToCart'));
      return;
    }
    if (!regionId) {
      setError(`${t('regionLabel')} tanlang.`);
      return;
    }
    if (!districtId) {
      setError(`${t('districtLabel')} tanlang.`);
      return;
    }
    if (!street.trim()) {
      setError(`${t('streetAddressLabel')} kiriting.`);
      return;
    }
    if (!postalCode.trim()) {
      setError(`${t('postalCodeLabel')} kiriting.`);
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        regionId: Number(regionId),
        districtId: districtId ? Number(districtId) : undefined,
        street: street.trim(),
        postalCode: postalCode.trim(),
        isDefault: addresses.length === 0 || editingAddressId ? undefined : true,
      };

      if (editingAddressId) {
        const updated = await updateClientAddress(token, editingAddressId, payload);
        if (!updated) {
          setError(t('addressUpdateFailed'));
          return;
        }
      } else {
        const created = await createClientAddress(token, payload);
        if (!created) {
          setError(t('addressSaveFailed'));
          return;
        }
      }

      const list = await getClientAddresses(token);
      const mapped = list.map((item, idx) => ({
        id: item.id || idx + 1,
        region: item.region || item.regionName || item.city || t('regionTashkent'),
        district: item.district || item.districtName || '',
        street: item.street || item.address || '',
        zip: item.zipCode || item.postalCode || '',
        isDefault: Boolean(item.isDefault || item.isPrimary),
      }));
      setAddresses(mapped);
      setSuccess(editingAddressId ? t('addressUpdatedSuccess') : t('addressSavedSuccess'));
      setIsFormOpen(false);
      resetForm();
    } catch (e) {
      setError(e?.message || t('addressSaveGenericError'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-[16px] border border-[#E4E9EE] p-4 md:p-6">
      <div className="space-y-3 mb-6">
        {addresses.map((address) => (
          <div
            key={address.id}
            className="border border-[#E4E9EE] rounded-[10px] p-3 md:p-4 bg-white"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-[#0B0F0E]">{address.region}, {address.district}</p>
                  {address.isDefault && (
                    <span className="px-2 py-0.5 text-[11px] rounded-full bg-[#EAF2FF] text-[#3D5BF6] font-bold">{t('mainAddress')}</span>
                  )}
                </div>
                <p className="text-xs text-[#818B9C] mt-1">{address.zip}</p>
                <p className="text-xs text-[#818B9C] mt-0.5">{address.street}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setSuccess('');
                  setEditingAddressId(address.id);
                  setIsFormOpen(true);
                  setRegionId(address.regionId ? String(address.regionId) : '');
                  setDistrictId(address.districtId ? String(address.districtId) : '');
                  setStreet(address.street || '');
                  setPostalCode(address.zip || '');
                }}
                className="text-xs text-[#818B9C] hover:text-[#3D5BF6] font-semibold"
              >
                {t('editAddrBtn')}
              </button>
            </div>
          </div>
        ))}
      </div>

      {isFormOpen && (
        <>
      <h3 className="text-sm font-bold text-[#0B0F0E] mb-4">
        {editingAddressId ? t('editAddrBtn') : t('addAddrBtn')}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#0B0F0E] mb-1.5">{t('regionLabel')}</label>
          <select
            value={regionId}
            onChange={(e) => {
              const nextRegionId = e.target.value;
              setRegionId(nextRegionId);
              const found = regions.find((item) => String(item.id) === String(nextRegionId));
              setDistrictId(found?.districts?.[0] ? String(found.districts[0].id) : '');
            }}
            className="w-full h-10 px-3 rounded-md border border-[#E4E9EE] bg-[#F9F9F9] text-sm focus:outline-none focus:border-[#3D5BF6]"
          >
            {regions.length > 0 ? regions.map((region, idx) => (
              <option key={region.id || idx} value={String(region.id || '')}>
                {region.name || region.title || region.region || t('regionLabel')}
              </option>
            )) : <option value="">{t('regionTashkent')}</option>}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B0F0E] mb-1.5">{t('districtLabel')}</label>
          <select
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            className="w-full h-10 px-3 rounded-md border border-[#E4E9EE] bg-[#F9F9F9] text-sm focus:outline-none focus:border-[#3D5BF6]"
          >
            {districts.length > 0 ? districts.map((district, idx) => (
              <option key={district.id || idx} value={String(district.id || '')}>
                {district.name || district.title || district.district || t('districtLabel')}
              </option>
            )) : <option value="">{t('districtChilonzor')}</option>}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-[#0B0F0E] mb-1.5">{t('streetAddressLabel')}</label>
          <input
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            className="w-full h-10 px-3 rounded-md border border-[#E4E9EE] bg-[#F9F9F9] text-sm focus:outline-none focus:border-[#3D5BF6]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-[#0B0F0E] mb-1.5">{t('postalCodeLabel')}</label>
          <input
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            className="w-full h-10 px-3 rounded-md border border-[#E4E9EE] bg-[#F9F9F9] text-sm focus:outline-none focus:border-[#3D5BF6]"
          />
        </div>
      </div>
      </>
      )}

      {(error || success) && (
        <p className={`mt-3 text-xs font-medium ${error ? 'text-[#E04124]' : 'text-[#1D9E34]'}`}>
          {error || success}
        </p>
      )}

      {isFormOpen ? (
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={saveAddress}
            className="w-full h-10 rounded-lg bg-[#3D5BF6] text-white text-sm font-semibold disabled:opacity-60"
            disabled={isSaving}
          >
            {isSaving ? `${t('saveBtn')}...` : t('saveBtn')}
          </button>
          <button
            type="button"
            onClick={() => {
              setError('');
              setSuccess('');
              setIsFormOpen(false);
              resetForm();
            }}
            className="w-full h-10 rounded-lg bg-[#F3F4F6] text-[#313736] text-sm font-semibold"
          >
            {t('cancelBtn')}
          </button>
        </div>
      ) : addresses.length === 0 ? (
        <button
          type="button"
          onClick={() => setIsFormOpen(true)}
          className="w-full h-10 rounded-lg bg-[#3D5BF6] text-white text-sm font-semibold"
        >
          {t('addAddrBtn')}
        </button>
      ) : null}
    </div>
  );
}
