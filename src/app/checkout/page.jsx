'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { REFERRAL_LINK_STORAGE_KEY } from '@/components/ReferralCapture';
import { createClientAddress, createOrder, getAddressRegions, getClientAddresses } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

const DELIVERY_FEE = 30000;

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, cartTotal, clearCart } = useCart();
  const { t, language } = useLanguage();
  const { isLoggedIn } = useAuth();
  const [regions, setRegions] = useState([]);
  const [selectedRegionId, setSelectedRegionId] = useState('');
  const [selectedDistrictId, setSelectedDistrictId] = useState('');
  const [street, setStreet] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [saveAddress, setSaveAddress] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingRegions, setIsLoadingRegions] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoadingRegions(true);
    getAddressRegions(language).then((list) => {
      if (!active) return;
      const normalized = Array.isArray(list) ? list : [];
      setRegions(normalized);
      const firstRegion = normalized[0];
      if (firstRegion) {
        setSelectedRegionId(String(firstRegion.id));
        setSelectedDistrictId(firstRegion.districts?.[0] ? String(firstRegion.districts[0].id) : '');
      }
      setIsLoadingRegions(false);
    });
    return () => {
      active = false;
    };
  }, [language]);

  const selectedRegion = useMemo(
    () => regions.find((item) => String(item.id) === String(selectedRegionId)) || null,
    [regions, selectedRegionId]
  );
  const districts = useMemo(() => selectedRegion?.districts || [], [selectedRegion]);
  const grandTotal = cartTotal + DELIVERY_FEE;

  const handlePlaceOrder = async () => {
    setError('');
    if (!isLoggedIn) {
      setError(t('loginToAddToCart'));
      return;
    }
    if (!selectedRegionId) {
      setError(`${t('regionLabel')} tanlanmagan`);
      return;
    }
    if (!selectedDistrictId) {
      setError(`${t('districtLabel')} tanlanmagan`);
      return;
    }
    if (!street.trim()) {
      setError(`${t('streetAddressLabel')} kiritilishi shart`);
      return;
    }
    if (!/^\d{6}$/.test(postalCode.trim())) {
      setError(`${t('postalCodeLabel')} 6 xonali bo'lishi shart`);
      return;
    }
    if (cartItems.length === 0) {
      setError(t('cartEmptyDesc'));
      return;
    }

    const token = localStorage.getItem('karvo_token');
    if (!token) {
      setError(t('loginToAddToCart'));
      return;
    }

    setIsSubmitting(true);
    try {
      // Prefer existing client address to avoid unnecessary create failures.
      const existingAddresses = await getClientAddresses(token);
      let createdAddressId = existingAddresses?.[0]?.id || null;

      if (!createdAddressId) {
        // Backend currently accepts only regionId for address creation.
        const createdAddress = await createClientAddress(token, {
          regionId: Number(selectedRegionId),
        });
        createdAddressId = createdAddress?.id || createdAddress?.data?.id || null;
      }

      if (!createdAddressId) {
        setError('Manzil topilmadi yoki yaratilmadi. Avval profil > Manzil bo‘limidan manzil saqlab ko‘ring.');
        return;
      }

      const payload = {
        addressId: String(createdAddressId),
        items: cartItems.map((item) => ({
          productId: String(item.id),
          quantity: Number(item.quantity) || 1,
        })),
        totalPrice: grandTotal,
      };

      try {
        const refId = localStorage.getItem(REFERRAL_LINK_STORAGE_KEY);
        if (refId) {
          payload.referralLinkId = refId;
        }
      } catch {
        /* ignore */
      }

      const createdOrder = await createOrder(token, payload);
      if (!createdOrder) {
        setError('Buyurtma yuborilmadi. Ma’lumotlarni tekshirib qaytadan urinib ko‘ring.');
        return;
      }

      try {
        localStorage.removeItem(REFERRAL_LINK_STORAGE_KEY);
      } catch {
        /* ignore */
      }

      clearCart();
      router.push('/order-success');
    } catch {
      setError('Buyurtma berishda xatolik yuz berdi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
      <nav className="flex items-center gap-2 text-sm text-[#818B9C] mb-6 overflow-x-auto whitespace-nowrap">
        <Link href="/" className="hover:text-[#3D5BF6]">{t('home')}</Link>
        <span>/</span>
        <Link href="/cart" className="hover:text-[#3D5BF6]">{t('cart')}</Link>
        <span>/</span>
        <span className="text-[#0B0F0E]">{t('checkout')}</span>
      </nav>

      <h1 className="text-2xl md:text-3xl font-black text-[#0B0F0E] mb-8">{t('checkout')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-[#E4E9EE] p-6">
            <h2 className="text-lg font-bold mb-4">{t('deliveryAddressTitle')}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#0B0F0E] mb-2">{t('regionLabel')}</label>
                <select
                  value={selectedRegionId}
                  onChange={(e) => {
                    const regionId = e.target.value;
                    setSelectedRegionId(regionId);
                    const region = regions.find((item) => String(item.id) === String(regionId));
                    setSelectedDistrictId(region?.districts?.[0] ? String(region.districts[0].id) : '');
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4E9EE] focus:outline-none focus:ring-2 focus:ring-[#3D5BF6]/20"
                >
                  {regions.map((region) => (
                    <option key={region.id} value={region.id}>{region.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0B0F0E] mb-2">{t('districtLabel')}</label>
                <select
                  value={selectedDistrictId}
                  onChange={(e) => setSelectedDistrictId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4E9EE] focus:outline-none focus:ring-2 focus:ring-[#3D5BF6]/20"
                >
                  {districts.map((district) => (
                    <option key={district.id} value={district.id}>{district.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0B0F0E] mb-2">{t('streetAddressLabel')}</label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder={t('streetAddressLabel')}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4E9EE] focus:outline-none focus:ring-2 focus:ring-[#3D5BF6]/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0B0F0E] mb-2">{t('postalCodeLabel')}</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder={t('postalCodeLabel')}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4E9EE] focus:outline-none focus:ring-2 focus:ring-[#3D5BF6]/20"
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />
                <span className="text-sm text-[#313736]">{t('saveAddress')}</span>
              </label>
              {isLoadingRegions && <p className="text-xs text-[#818B9C]">Viloyatlar yuklanmoqda...</p>}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E4E9EE] p-6">
            <h2 className="text-lg font-bold mb-4">{t('paymentTypeTitle')}</h2>
            <div className="grid grid-cols-1 gap-4">
              <label className="flex-1 p-4 border-2 border-[#E4E9EE] rounded-xl cursor-pointer hover:border-[#3D5BF6] transition-colors">
                <input type="radio" name="payment" value="cash" checked readOnly className="mr-2" />
                <span>{t('paymentCash')}</span>
              </label>
            </div>
          </div>
        </div>

        <div>
          <div className="bg-[#F9F9F9] rounded-2xl border border-[#E4E9EE] p-6 sticky top-24">
            <h3 className="font-semibold mb-4">{t('cartSummaryTitle')}</h3>
            <p className="text-sm text-[#818B9C] mb-4">
              {cartItems.length} {t('foundProducts')}
            </p>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-[#818B9C]">{t('cartSubtotal')}</span>
                <span className="font-medium">{formatPrice(cartTotal)} {t('currency')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#818B9C]">{t('cartShipping')}</span>
                <span className="font-medium">{formatPrice(DELIVERY_FEE)} {t('currency')}</span>
              </div>
            </div>
            <div className="border-t border-[#E4E9EE] pt-4 flex justify-between font-semibold mb-6">
              <span>{t('cartTotalAmountLabel')}</span>
              <span className="text-[#3D5BF6]">{formatPrice(grandTotal)} {t('currency')}</span>
            </div>
            {error && (
              <p className="text-xs text-[#E04124] mb-3">{error}</p>
            )}
            <button
              onClick={handlePlaceOrder}
              disabled={isSubmitting || isLoadingRegions}
              className="w-full py-3 bg-[#3D5BF6] text-white font-medium rounded-xl hover:bg-[#2e47c7] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Yuklanmoqda...' : t('placeOrderBtn')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
