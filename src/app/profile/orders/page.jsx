'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { formatImageUrl, getMyOrders, getProduct, getProducts } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

const getOrderStatusLabel = (status) => {
  const key = String(status || '').toLowerCase();
  if (['new', 'pending', 'hold', 'archived', 'callback', 'returned', 'rejected'].includes(key)) {
    return 'Jarayonda';
  }
  if (['delivering', 'ready_for_delivery'].includes(key)) {
    return 'Yetkazilmoqda';
  }
  if (key === 'delivered') {
    return 'Mijozga topshirilgan';
  }
  return 'Jarayonda';
};

const getItemTitle = (item) =>
  item?.product?.translations?.[0]?.title ||
  item?.productTitle ||
  item?.product?.name ||
  item?.productName ||
  item?.name ||
  'Mahsulot';

const getItemImage = (item) =>
  formatImageUrl(
    item?.product?.images?.[0]?.url ||
    item?.product?.imageUrl ||
    item?.productImage ||
    item?.imageUrl ||
    item?.thumbnail ||
    item?.product?.image ||
    item?.image
  ) || '';

const getItemStatus = (item, orderStatus) =>
  item?.status ||
  item?.orderStatus ||
  item?.deliveryStatus ||
  orderStatus;

const getOrderId = (order) => order?.id || order?._id || order?.orderId || null;

const getOrderItems = (order) =>
  order?.items ||
  order?.orderItems ||
  order?.products ||
  order?.productItems ||
  [];

const extractOrdersList = (res) => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.orders)) return res.orders;
  if (Array.isArray(res?.results)) return res.results;
  if (Array.isArray(res?.data?.items)) return res.data.items;
  if (Array.isArray(res?.data?.orders)) return res.data.orders;
  return [];
};

const resolveItemImage = async (item, language) => {
  const existing = getItemImage(item);
  if (existing) return item;

  const productId = item?.productId || item?.product?.id || item?.product?._id || null;
  let product = null;
  if (productId) {
    product = await getProduct(productId, language).catch(() => null);
  }

  if (!product) {
    const title = getItemTitle(item);
    if (title && title !== 'Mahsulot') {
      const searchRes = await getProducts({ search: title, page: 1, limit: 8 }, language).catch(() => null);
      const candidates = searchRes?.data || [];
      const normalizedTitle = String(title).toLowerCase().trim();
      product =
        candidates.find((p) => String(p?.name || '').toLowerCase().trim() === normalizedTitle) ||
        candidates.find((p) => String(p?.name || '').toLowerCase().includes(normalizedTitle)) ||
        candidates[0] ||
        null;
    }
  }

  const resolvedImage = formatImageUrl(product?.images?.[0]?.url || product?.image || product?.imageUrl);
  if (!resolvedImage) return item;

  return {
    ...item,
    productImage: resolvedImage,
    product: {
      ...(item?.product || {}),
      image: resolvedImage,
      images: product?.images || item?.product?.images,
      name: item?.product?.name || product?.name,
      translations: item?.product?.translations || product?.translations,
    },
  };
};

const resolveOrderImages = async (orders, language) =>
  Promise.all(
    orders.map(async (order) => {
      const items = getOrderItems(order);
      if (!Array.isArray(items) || items.length === 0) return order;
      const mappedItems = await Promise.all(items.map((item) => resolveItemImage(item, language)));
      if (order?.items) return { ...order, items: mappedItems };
      if (order?.orderItems) return { ...order, orderItems: mappedItems };
      if (order?.products) return { ...order, products: mappedItems };
      if (order?.productItems) return { ...order, productItems: mappedItems };
      return { ...order, items: mappedItems };
    })
  );

const OrderItemImage = ({ item }) => {
  const imageSrc = getItemImage(item);
  if (!imageSrc) {
    return (
      <div className="w-9 h-9 rounded bg-[#F7F8FA] border border-[#EEF1F5] flex items-center justify-center shrink-0">
        <svg className="w-4 h-4 text-[#C0C7D3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M4 16l4.5-4.5a2 2 0 012.8 0L16 16m-1-1 1.5-1.5a2 2 0 012.8 0L20 15m-2 5H6a2 2 0 01-2-2V6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2z" />
        </svg>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={imageSrc} alt={getItemTitle(item)} className="w-9 h-9 rounded object-contain bg-[#F7F8FA]" />
  );
};

export default function ProfileOrdersPage() {
  const { t, language } = useLanguage();
  const { token, user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token || user?.role === 'seller') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- mijoz emas / token yo'q: yuklash tugatildi
      setIsLoading(false);
      return;
    }
    let active = true;
    setIsLoading(true);
    (async () => {
      try {
        const res = await getMyOrders(token, { page: 1, limit: 20, lang: language });
        if (!active) return;

        const list = extractOrdersList(res);
        const enrichedWithImages = await resolveOrderImages(list, language);
        if (!active) return;
        setOrders(enrichedWithImages);
      } catch {
        if (!active) return;
        setOrders([]);
      } finally {
        if (!active) return;
        setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [language, token, user?.role]);

  return (
    <div className="bg-white rounded-[16px] border border-[#E4E9EE] p-4 md:p-6">
      <h2 className="text-base md:text-lg font-bold text-[#0B0F0E] mb-4">{t('profileOrders')}</h2>
      {isLoading ? (
        <p className="text-sm text-[#818B9C]">Yuklanmoqda...</p>
      ) : orders.length === 0 ? (
        <p className="text-sm text-[#818B9C]">{t('noData') || "Ma'lumot topilmadi"}</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order, orderIdx) => (
            <div key={getOrderId(order) || `order-${orderIdx}`} className="border border-[#E4E9EE] rounded-[10px] overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E4E9EE] flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#0B0F0E]">{t('orderId')} #{getOrderId(order) || '-'}</p>
                  <p className="text-xs text-[#818B9C] mt-0.5">
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '-'} {t('orderedDate')}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#9C8B49]">{getOrderStatusLabel(order.status)}</span>
              </div>
              <div>
                {getOrderItems(order).length > 0 ? (
                  getOrderItems(order).map((item, idx) => (
                    <div
                      key={`${getOrderId(order) || 'order'}-${item.id || idx}`}
                      className={`px-4 py-3 flex items-center justify-between gap-3 ${idx !== getOrderItems(order).length - 1 ? 'border-b border-[#EEF1F5]' : ''}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <OrderItemImage item={item} />
                        <div className="min-w-0">
                          <p className="text-xs md:text-sm font-medium text-[#0B0F0E] truncate">{getItemTitle(item)}</p>
                          <p className="text-xs text-[#3D5BF6] font-semibold">{formatPrice(Number(item?.price) || 0)} {t('currency')}</p>
                        </div>
                      </div>
                      <span className="text-[11px] text-[#9C8B49] font-semibold shrink-0">
                        {getOrderStatusLabel(getItemStatus(item, order.status))}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-3 flex items-center justify-between">
                    <p className="text-sm text-[#0B0F0E]">{getOrderItems(order).length || 0} {t('productsCount')}</p>
                    <p className="text-sm font-semibold text-[#3D5BF6]">{formatPrice(Number(order.totalPrice) || 0)} {t('currency')}</p>
                  </div>
                )}
                <div className="px-4 py-2 border-t border-[#EEF1F5] flex justify-end">
                  <p className="text-sm font-semibold text-[#3D5BF6]">{formatPrice(Number(order.totalPrice) || 0)} {t('currency')}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
