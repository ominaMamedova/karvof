'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { getSellerOrderRequests, getSellerTransactionInfo } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import ProfileOrdersPage from './orders/page';

export default function ProfilePage() {
  const { t } = useLanguage();
  const { user, token } = useAuth();
  const isSeller = user?.role === 'seller';
  const [sellerOrders, setSellerOrders] = useState([]);
  const [transactionInfo, setTransactionInfo] = useState(null);

  useEffect(() => {
    if (!isSeller || !token) return;
    let active = true;

    const loadSellerData = async () => {
      const [ordersRes, transactionRes] = await Promise.all([
        getSellerOrderRequests(token, { page: 1, limit: 6 }),
        getSellerTransactionInfo(token),
      ]);
      if (!active) return;
      setSellerOrders(ordersRes?.data || []);
      setTransactionInfo(transactionRes);
    };

    loadSellerData();
    return () => {
      active = false;
    };
  }, [isSeller, token]);

  const sellerStats = useMemo(() => {
    const completed = sellerOrders.filter((item) => item?.status === 'delivered').length;
    const pending = sellerOrders.filter((item) => ['new', 'pending'].includes(item?.status)).length;
    const rejected = sellerOrders.filter((item) => item?.status === 'rejected').length;
    return {
      streamId: transactionInfo?.streamId ?? user?.id ?? '-',
      balance: Number(transactionInfo?.balance) || 0,
      hold: Number(transactionInfo?.holdAmount) || 0,
      totalPaid: Number(transactionInfo?.paidAmount) || 0,
      completed,
      pending,
      rejected,
    };
  }, [sellerOrders, transactionInfo, user?.id]);

  const monthlyStats = useMemo(() => {
    const months = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
    const values = new Array(12).fill(0);
    sellerOrders.forEach((item) => {
      const date = item?.createdAt ? new Date(item.createdAt) : null;
      if (!date || Number.isNaN(date.getTime())) return;
      values[date.getMonth()] += 1;
    });
    return months.map((label, index) => ({ label, value: values[index] }));
  }, [sellerOrders]);

  if (isSeller) {
    const pieTotal = Math.max(sellerOrders.length, 1);
    const completedPct = Math.round((sellerStats.completed / pieTotal) * 100);
    const pendingPct = Math.round((sellerStats.pending / pieTotal) * 100);
    const maxMonth = Math.max(...monthlyStats.map((item) => item.value), 1);

    return (
      <div className="space-y-4 md:space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-[#E4E9EE] bg-white p-3.5">
            <p className="text-[11px] text-[#818B9C]">{t('sellerInProgress') || t('jarayonda')}</p>
            <p className="text-[18px] leading-6 font-bold text-[#0B0F0E] mt-1">{formatPrice(sellerStats.hold)} {t('currency')}</p>
          </div>
          <div className="rounded-xl border border-[#E4E9EE] bg-white p-3.5">
            <p className="text-[11px] text-[#818B9C]">{t('sellerBalance') || 'Balans'}</p>
            <p className="text-[18px] leading-6 font-bold text-[#0B0F0E] mt-1">{formatPrice(sellerStats.balance)} {t('currency')}</p>
          </div>
          <div className="rounded-xl border border-[#E4E9EE] bg-white p-3.5">
            <p className="text-[11px] text-[#818B9C]">{t('sellerTotalPaid') || t('sellerPayout')}</p>
            <p className="text-[18px] leading-6 font-bold text-[#0B0F0E] mt-1">{formatPrice(sellerStats.totalPaid)} {t('currency')}</p>
          </div>
        </div>

        <div className="rounded-[12px] border border-[#E4E9EE] bg-white p-3.5 md:p-5">
          <h2 className="text-sm md:text-base font-bold text-[#0B0F0E] mb-4">{t('sellerDashboard') || 'Dashboard'}</h2>
          <div className="space-y-4">
            <div className="rounded-[10px] border border-[#EEF1F5] p-3 md:p-4">
              <div className="flex items-center justify-center">
                <div
                  className="w-44 h-44 rounded-full border-8 border-white shadow-inner"
                  style={{
                    background: `conic-gradient(#F54D7E 0 ${pendingPct}%, #FC9445 ${pendingPct}% ${pendingPct + completedPct}%, #F5C352 ${pendingPct + completedPct}% 100%)`,
                  }}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-3 justify-center text-xs text-[#818B9C]">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#F54D7E]" /> {t('jarayonda')}</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#FC9445]" /> {t('delivered') || 'Delivered'}</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#F5C352]" /> {t('rejected') || 'Rejected'}</span>
              </div>
            </div>

            <div className="rounded-[10px] border border-[#EEF1F5] p-3 md:p-4">
              <div className="h-44 md:h-52 flex items-end gap-1.5 md:gap-2">
                {monthlyStats.map((month) => (
                  <div key={month.label} className="flex-1 min-w-0 flex flex-col items-center gap-1">
                    <div className="w-full bg-[#8FD0F8] rounded-t-sm" style={{ height: `${Math.max(8, (month.value / maxMonth) * 160)}px` }} />
                    <span className="text-[10px] text-[#818B9C]">{month.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[12px] border border-[#E4E9EE] bg-white p-3.5 md:p-5">
          <h2 className="text-sm md:text-base font-bold text-[#0B0F0E] mb-3">{t('sellerNews') || 'Yangiliklar'}</h2>
          <div className="space-y-3">
            {sellerOrders.slice(0, 2).map((order) => (
              <div key={order.id} className="flex gap-3 rounded-lg border border-[#EEF1F5] p-2.5">
                <div className="w-20 h-16 rounded-md bg-[#F4F7FA] shrink-0 flex items-center justify-center text-[#8FA1B8] text-xs">KARVO</div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B0F0E] truncate">{t('sellerLatestRequests') || "So'nggi so'rovlar"} #{order.id}</p>
                  <p className="text-xs text-[#818B9C] mt-1 line-clamp-2">{order.customerPhone || order.clientPhone || '-'}</p>
                  <p className="text-[11px] text-[#A3ACB9] mt-1">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '-'}</p>
                </div>
              </div>
            ))}
            {sellerOrders.length === 0 ? (
              <p className="text-sm text-[#818B9C]">{t('noData') || "Ma'lumot topilmadi"}</p>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return <ProfileOrdersPage />;
}
