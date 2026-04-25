export const API_BASE = 'https://karvo-production.up.railway.app';

/** Target orqali buyurtma (POST) — public API yo‘li */
export const TARGET_ORDER_POST_PATH = '/api/v1/shop/orders/target';

export function getTargetOrderPostUrl() {
  if (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_TARGET_ORDER_POST_URL) {
    return String(process.env.NEXT_PUBLIC_TARGET_ORDER_POST_URL).trim();
  }
  return `${API_BASE}${TARGET_ORDER_POST_PATH}`;
}

/** Sahifa matni / endpoint — agar backend bersa ishlatiladi */
export async function getTargetApiDocumentation() {
  const data = await fetchApi('/content/target-api');
  return data?.data ?? data ?? null;
}

export async function getSellerTargetApiDocumentation(token) {
  if (!token) return null;
  const data = await fetchApi('/seller/me/target-api-docs', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data?.data ?? data ?? null;
}

// Get current language from cookies (works in both client and server)
export const getLanguage = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('karvo_lang') || 'uz';
  }
  // For server side, we might need to use cookies but let's see how next.js treats this
  // In Next.js server components, we can pass language explicitly to these functions
  return 'uz';
};

// Helper to format image URL
export const formatImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  // If it's a relative path from API, prepend API_BASE
  return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
};

export async function fetchApi(endpoint, options) {
  const url = `${API_BASE}${endpoint}`;
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...options?.headers,
      },
    });
    if (!res.ok) {
      console.warn(`⚠️ API ERROR [${res.status}] at ${endpoint}`);
      return null;
    }
    return res.json();
  } catch (error) {
    console.error(`❌ Fetch failure at ${endpoint}:`, error.cause ? error.cause : error);
    return null;
  }
}

// Fallback data in case API is down
const MOCK_CATEGORIES = [
  { id: 1, name: 'Elektronika' },
  { id: 2, name: 'Maishiy texnika' },
  { id: 3, name: 'Kiyim' },
  { id: 4, name: 'Poyabzallar' },
  { id: 5, name: 'Aksessuarlar' },
  { id: 6, name: 'Kitoblar' },
];

export async function getCategories(lang = 'uz') {
  try {
    const data = await fetchApi('/category');
    if (!data) return MOCK_CATEGORIES;
    const list = data?.data ?? (Array.isArray(data) ? data : []);

    // Format categories to have direct 'name' and 'image' properties for easier use
    const formatted = list.map(cat => ({
      ...cat,
      name: cat.translations?.find(t => t.lang === lang)?.name ||
        cat.translations?.find(t => t.lang === 'uz')?.name ||
        cat.translations?.[0]?.name || cat.name,
      image: formatImageUrl(cat.iconUrl || cat.image)
    }));

    return formatted.length > 0 ? formatted : MOCK_CATEGORIES;
  } catch {
    return MOCK_CATEGORIES;
  }
}

const MOCK_PRODUCTS = [
  { id: 1, name: 'iPhone 15 Pro Max', price: 16500000, description: 'Apple iPhone 15 Pro Max 256GB', image: 'https://placehold.co/400x500/f9f9f9/3d5bf6?text=iPhone+15' },
  { id: 2, name: 'Samsung Galaxy S24 Ultra', price: 14200000, description: 'Samsung Galaxy S24 Ultra 512GB', image: 'https://placehold.co/400x500/f9f9f9/3d5bf6?text=S24+Ultra' },
  { id: 3, name: 'MacBook Air M3', price: 13800000, description: 'Apple MacBook Air 13 M3 8/256GB', image: 'https://placehold.co/400x500/f9f9f9/3d5bf6?text=MacBook+Air' },
  { id: 4, name: 'Sony PlayStation 5 Slim', price: 6200000, description: 'Sony PlayStation 5 Slim Disc Edition', image: 'https://placehold.co/400x500/f9f9f9/3d5bf6?text=PS5+Slim' },
  { id: 5, name: 'AirPods Pro 2', price: 2800000, description: 'Apple AirPods Pro 2nd Gen', image: 'https://placehold.co/400x500/f9f9f9/3d5bf6?text=AirPods+Pro' },
  { id: 6, name: 'iPad Pro 12.9 M2', price: 12500000, description: 'Apple iPad Pro 12.9 M2 128GB', image: 'https://placehold.co/400x500/f9f9f9/3d5bf6?text=iPad+Pro' },
  { id: 7, name: 'Apple Watch Series 9', price: 5400000, description: 'Apple Watch Series 9 45mm', image: 'https://placehold.co/400x500/f9f9f9/3d5bf6?text=Apple+Watch' },
  { id: 8, name: 'Dyson V15 Detect', price: 8900000, description: 'Dyson V15 Detect Vacuum Cleaner', image: 'https://placehold.co/400x500/f9f9f9/3d5bf6?text=Dyson+V15' },
];

const MOCK_BANNERS = [
  { id: 1, image: 'https://placehold.co/1600x600/f9f9f9/3d5bf6?text=Karvo+Banner+1', link: '/categories' },
  { id: 2, image: 'https://placehold.co/1600x600/3d5bf6/ffffff?text=Karvo+Banner+2', link: '/categories' },
  { id: 3, image: 'https://placehold.co/1600x600/0b0f0e/ffffff?text=Karvo+Banner+3', link: '/categories' },
];

export async function getProducts(params, lang = 'uz') {
  try {
    const searchParams = new URLSearchParams();
    if (params?.category_id && params.category_id !== 'all') searchParams.set('categoryId', String(params.category_id));
    if (params?.search) searchParams.set('search', params.search);
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.minPrice) searchParams.set('minPrice', String(params.minPrice));
    if (params?.maxPrice) searchParams.set('maxPrice', String(params.maxPrice));

    const qs = searchParams.toString();
    const data = await fetchApi(`/product${qs ? `?${qs}` : ''}`);

    if (!data) {
      // If no data and no filters, return MOCK_PRODUCTS as fallback
      // If filters are applied, return empty list to show "Not Found"
      const hasFilters = params?.category_id || params?.search || params?.minPrice || params?.maxPrice;
      return hasFilters ? { data: [], total: 0 } : { data: MOCK_PRODUCTS, total: MOCK_PRODUCTS.length };
    }

    const list = data?.data ?? (Array.isArray(data) ? data : []);
    const total = data?.total ?? list.length;

    // Format products to have direct 'name' and 'image' properties for the UI
    const formatted = list.map(product => ({
      ...product,
      name: product.translations?.find(t => t.lang === lang)?.title ||
        product.translations?.find(t => t.lang === 'uz')?.title ||
        product.translations?.[0]?.title || product.name,
      image: formatImageUrl(product.images?.[0]?.url || product.image),
      price: Number(product.price) || 0
    }));

    return { data: formatted, total: total };
  } catch {
    const hasFilters = params?.category_id || params?.search || params?.minPrice || params?.maxPrice;
    return hasFilters ? { data: [], total: 0 } : { data: MOCK_PRODUCTS, total: MOCK_PRODUCTS.length };
  }
}

export async function getBanners(lang = 'uz') {
  try {
    const data = await fetchApi('/banner');
    if (!data) return MOCK_BANNERS;

    // The API might return { data: [...] } or just [...]
    const list = data?.data ?? (Array.isArray(data) ? data : []);

    if (list.length === 0) return MOCK_BANNERS;

    // Format banners to ensure they have an 'image' property
    const formatted = list.map(banner => ({
      ...banner,
      // Check for different possible image field names, including device-specific ones
      image: formatImageUrl(
        banner.desktopImageUrl ||
        banner.imageUrl ||
        banner.image ||
        banner.image_url ||
        banner.img
      ),
      title: banner.translations?.find(t => t.lang === lang)?.title ||
        banner.translations?.find(t => t.lang === 'uz')?.title ||
        banner.translations?.[0]?.title || banner.title
    }));

    return formatted;
  } catch (error) {
    console.error('Error fetching banners:', error);
    return MOCK_BANNERS;
  }
}

export async function getProduct(id, lang = 'uz') {
  try {
    const data = await fetchApi(`/product/${id}`);
    if (!data) {
      // Use == to match both string and number IDs
      const mock = MOCK_PRODUCTS.find(p => p.id == id);
      if (!mock) return null;
      return mock;
    }
    const product = data?.data ?? data;

    return {
      ...product,
      name: product.translations?.find(t => t.lang === lang)?.title ||
        product.translations?.find(t => t.lang === 'uz')?.title ||
        product.translations?.[0]?.title || product.name,
      description: product.translations?.find(t => t.lang === lang)?.description ||
        product.translations?.find(t => t.lang === 'uz')?.description ||
        product.translations?.[0]?.description || product.description,
      image: formatImageUrl(product.images?.[0]?.url || product.image),
      price: Number(product.price) || 0
    };
  } catch {
    return MOCK_PRODUCTS.find(p => p.id == id) || null;
  }
}

export async function getMe(token) {
  if (!token) return null;
  const data = await fetchApi('/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data?.data ?? data ?? null;
}

export async function getClientAddresses(token) {
  if (!token) return [];
  const data = await fetchApi('/client/addresses', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const list =
    data?.data?.addresses ??
    data?.addresses ??
    data?.data ??
    (Array.isArray(data) ? data : []);
  return Array.isArray(list) ? list : [];
}

export async function updateMyProfile(token, payload) {
  if (!token) return null;
  const data = await fetchApi('/user/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data?.data ?? data ?? null;
}

export async function changeMyPassword(token, payload) {
  if (!token) return null;

  const endpointCandidates = [
    '/user/me/password',
    '/user/change-password',
    '/auth/change-password',
    '/auth/password/change',
    '/user/password',
  ];
  const methodCandidates = ['PATCH', 'POST'];
  const payloadCandidates = [
    payload,
    {
      oldPassword: payload.oldPassword,
      newPassword: payload.newPassword,
    },
    {
      currentPassword: payload.currentPassword || payload.oldPassword,
      newPassword: payload.newPassword,
    },
    {
      password: payload.newPassword,
      oldPassword: payload.oldPassword,
    },
  ];

  let lastErrorMessage = 'Parolni o‘zgartirish amalga oshmadi.';

  for (const endpoint of endpointCandidates) {
    for (const method of methodCandidates) {
      for (const bodyPayload of payloadCandidates) {
        try {
          const res = await fetch(`${API_BASE}${endpoint}`, {
            method,
            cache: 'no-store',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(bodyPayload),
          });
          const json = await res.json().catch(() => null);
          if (!res.ok) {
            const messageRaw = json?.message || json?.error;
            const message = Array.isArray(messageRaw) ? messageRaw.join('\n') : messageRaw;
            if (message) lastErrorMessage = String(message);
            continue;
          }
          return json?.data ?? json ?? { success: true };
        } catch (error) {
          if (error instanceof Error && error.message) {
            lastErrorMessage = error.message;
          }
        }
      }
    }
  }

  throw new Error(lastErrorMessage);
}

export async function getAddressRegions(lang = 'uz') {
  const data = await fetchApi('/addresses/regions', {
    headers: {
      'x-lang': lang,
    },
  });
  const list = data?.data ?? (Array.isArray(data) ? data : []);
  return Array.isArray(list) ? list : [];
}

export async function createClientAddress(token, payload) {
  if (!token) return null;
  const res = await fetch(`${API_BASE}/client/addresses`, {
    method: 'POST',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const messageRaw = json?.message;
    const message = Array.isArray(messageRaw) ? messageRaw.join('\n') : messageRaw;
    throw new Error(message || `API ERROR [${res.status}] at /client/addresses`);
  }
  return json?.data ?? json ?? null;
}

export async function updateClientAddress(token, addressId, payload) {
  if (!token || !addressId) return null;
  const url = `${API_BASE}/client/addresses/${addressId}`;

  const request = async (method) => {
    const res = await fetch(url, {
      method,
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      const messageRaw = json?.message;
      const message = Array.isArray(messageRaw) ? messageRaw.join('\n') : messageRaw;
      throw new Error(message || `API ERROR [${res.status}] at /client/addresses/${addressId}`);
    }
    return json?.data ?? json ?? null;
  };

  try {
    return await request('PATCH');
  } catch {
    return request('PUT');
  }
}

export async function loginWithPassword(payload) {
  const data = await fetchApi('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data?.data ?? data ?? null;
}

export async function registerUser(payload) {
  const url = `${API_BASE}/auth/register`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      let message = json?.message || `API ERROR [${res.status}] at /auth/register`;
      if (typeof message === 'string' && message.toLowerCase().includes("tasdiqlash kodi")) {
        message = "Backend hozircha tasdiqlash kodisiz registerga ruxsat bermayapti.";
      }
      throw new Error(message);
    }
    return json?.data ?? json ?? null;
  } catch (error) {
    if (error instanceof Error) throw error;
    throw new Error('Register request failed');
  }
}

export async function requestOtpCode(payload) {
  const url = `${API_BASE}/auth/request-otp`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      const message = json?.message || `API ERROR [${res.status}] at /auth/request-otp`;
      throw new Error(message);
    }
    return json?.data ?? json ?? null;
  } catch (error) {
    if (error instanceof Error) throw error;
    throw new Error('OTP request failed');
  }
}

/** SMS kod bilan kirish / ro‘yxatdan keyin sessiya (POST /auth/phone-verify) */
export async function verifyPhoneAuth(payload) {
  const url = `${API_BASE}/auth/phone-verify`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      const message = json?.message || `API ERROR [${res.status}] at /auth/phone-verify`;
      throw new Error(message);
    }
    return json?.data ?? json ?? null;
  } catch (error) {
    if (error instanceof Error) throw error;
    throw new Error('Phone verify failed');
  }
}

export async function loginWithTelegram(payload) {
  const url = `${API_BASE}/auth/telegram`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      const message = json?.message || `API ERROR [${res.status}] at /auth/telegram`;
      throw new Error(message);
    }
    return json?.data ?? json ?? null;
  } catch (error) {
    if (error instanceof Error) throw error;
    throw new Error('Telegram auth failed');
  }
}

export async function getMyReferralLinks(token) {
  if (!token) return [];
  const data = await fetchApi('/referral-link', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const list = data?.data ?? data?.items ?? (Array.isArray(data) ? data : []);
  return Array.isArray(list) ? list : [];
}

export async function createReferralLink(token, payload) {
  if (!token) return null;
  const url = `${API_BASE}/referral-link`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const rawText = await res.text().catch(() => '');
    const json = rawText ? (() => { try { return JSON.parse(rawText); } catch { return null; } })() : null;
    if (!res.ok) {
      const messageRaw = json?.message;
      const messageFromApi = Array.isArray(messageRaw) ? messageRaw.join('\n') : messageRaw;
      const message =
        messageFromApi ||
        json?.error ||
        (json ? JSON.stringify(json) : null) ||
        rawText ||
        `API ERROR [${res.status}] at /referral-link`;
      const payloadPreview = (() => {
        try { return JSON.stringify(payload); } catch { return '[unserializable payload]'; }
      })();
      throw new Error(`${message}\n\nPayload: ${payloadPreview}`);
    }
    return json?.data ?? json ?? null;
  } catch (error) {
    if (error instanceof Error) throw error;
    throw new Error('Create referral link failed');
  }
}

export async function getReferralLinkAds(token, refId) {
  if (!token || !refId) return null;
  // Swagger'da requestBody ko'rsatilmagan, shuning uchun bo'sh POST yuboramiz.
  const data = await fetchApi(`/referral-link/${refId}/ads`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data?.data ?? data ?? null;
}

export async function deleteReferralLink(token, id) {
  if (!token || !id) return null;
  const url = `${API_BASE}/referral-link/${id}`;
  try {
    const res = await fetch(url, {
      method: 'DELETE',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    const rawText = await res.text().catch(() => '');
    const json = rawText ? (() => { try { return JSON.parse(rawText); } catch { return null; } })() : null;
    if (!res.ok) {
      const messageRaw = json?.message;
      const messageFromApi = Array.isArray(messageRaw) ? messageRaw.join('\n') : messageRaw;
      const message = messageFromApi || json?.error || rawText || `API ERROR [${res.status}] at /referral-link/${id}`;
      throw new Error(message);
    }
    return json?.data ?? json ?? { success: true };
  } catch (error) {
    if (error instanceof Error) throw error;
    throw new Error('Delete referral link failed');
  }
}

export async function getStreamStatistics(token, params = {}) {
  if (!token) return { data: [], page: 1, pages: 1, total: 0, limit: params?.limit || 10 };
  const search = new URLSearchParams();
  if (params.page) search.set('page', String(params.page));
  if (params.limit) search.set('limit', String(params.limit));
  if (params.search) search.set('search', String(params.search));
  if (params.order) search.set('order', String(params.order));
  if (params.period) search.set('period', String(params.period));
  const qs = search.toString();
  const data = await fetchApi(`/stats/stream${qs ? `?${qs}` : ''}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data?.data ? data : (data ?? { data: [], page: 1, pages: 1, total: 0, limit: params?.limit || 10 });
}

export async function getSellerOrderRequests(token, params = {}) {
  if (!token) {
    return { data: [], total: 0, page: 1, pages: 1, limit: params?.limit ?? 10 };
  }
  const search = new URLSearchParams();
  if (params.page) search.set('page', String(params.page));
  if (params.limit) search.set('limit', String(params.limit));
  if (params.status) search.set('status', String(params.status));
  if (params.lang) search.set('lang', String(params.lang));
  const qs = search.toString();
  const data = await fetchApi(`/seller/me/order-requests${qs ? `?${qs}` : ''}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!data) return { data: [], total: 0, page: 1, pages: 1, limit: params?.limit ?? 10 };
  const list = data?.data ?? (Array.isArray(data) ? data : []);
  return {
    data: Array.isArray(list) ? list : [],
    total: Number(data?.total) ?? (Array.isArray(list) ? list.length : 0),
    page: Number(data?.page) || Number(params.page) || 1,
    pages: Number(data?.pages) || 1,
    limit: Number(data?.limit) || Number(params?.limit) || 10,
  };
}

export async function getSellerTransactionInfo(token) {
  if (!token) return null;
  const data = await fetchApi('/seller/me/transaction/info', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data?.data ?? data ?? null;
}

/** To'lovlar tarixi (payout / tranzaksiyalar ro'yxati) */
export async function getSellerTransactions(token, params = {}) {
  if (!token) return { data: [], page: 1, pages: 1, total: 0, limit: params?.limit ?? 10 };
  // Backendlarda /seller/me/transactions route ko'pincha mavjud emas (404/400).
  // Console shovqinini oldini olish uchun bu yerda faqat info endpointdan
  // mavjud bo'lsa history ro'yxatini olamiz; aks holda bo'sh qaytaramiz.
  const info = await getSellerTransactionInfo(token);
  const list =
    info?.transactions ??
    info?.history ??
    info?.items ??
    info?.payouts ??
    [];
  const normalizedList = Array.isArray(list) ? list : [];
  const limit = Number(params?.limit) || 10;
  const page = Math.max(1, Number(params?.page) || 1);
  const total = normalizedList.length;
  const pages = Math.max(1, Math.ceil(total / limit) || 1);
  const start = (page - 1) * limit;
  const paged = normalizedList.slice(start, start + limit);
  return {
    data: paged,
    page,
    pages,
    total,
    limit,
  };
}

/**
 * Konkurs: GET /seller/me/contest (yoki /contest/leaderboard) — javob shakli moslashtirilgan
 */
export async function getSellerContest(token, params = {}) {
  const empty = {
    startDate: null,
    endDate: null,
    progressPercent: 0,
    rows: [],
    page: 1,
    pages: 1,
    total: 0,
    prizesUrl: null,
  };
  if (!token) return empty;

  const search = new URLSearchParams();
  if (params.page) search.set('page', String(params.page));
  if (params.limit) search.set('limit', String(params.limit));
  const qs = search.toString();

  let data = await fetchApi(`/seller/me/contest${qs ? `?${qs}` : ''}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!data) {
    data = await fetchApi(`/contest/leaderboard${qs ? `?${qs}` : ''}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  const normalized = normalizeSellerContest(data, params);
  return normalized ?? empty;
}

function normalizeSellerContest(data, params) {
  if (!data) return null;
  const root = data?.data ?? data;
  const period = root?.period ?? root?.contestPeriod ?? {};
  const startDate = period.startDate ?? period.start ?? root.startDate ?? root.dateFrom ?? null;
  const endDate = period.endDate ?? period.end ?? root.endDate ?? root.dateTo ?? null;

  let progressPercent = Number(root.progressPercent ?? root.progress ?? period?.progress);
  const s = startDate ? new Date(startDate).getTime() : NaN;
  const e = endDate ? new Date(endDate).getTime() : NaN;
  const now = Date.now();
  if (!Number.isFinite(progressPercent) && Number.isFinite(s) && Number.isFinite(e) && e > s) {
    progressPercent = Math.round(((now - s) / (e - s)) * 100);
  }
  if (!Number.isFinite(progressPercent)) progressPercent = 0;
  progressPercent = Math.min(100, Math.max(0, progressPercent));

  const list = root.leaderboard ?? root.rows ?? root.data ?? root.items ?? [];
  const rows = Array.isArray(list) ? list : [];

  const page = Number(root.page ?? params.page ?? 1) || 1;
  const totalRaw = root.total;
  const total =
    totalRaw != null && totalRaw !== '' && Number.isFinite(Number(totalRaw)) ? Number(totalRaw) : rows.length;
  const limit = Number(params.limit ?? root.limit ?? 10) || 10;
  let pages = Number(root.pages);
  if (!pages || pages < 1) pages = Math.max(1, Math.ceil(total / limit) || 1);

  const prizesUrl = root.prizesUrl ?? root.prizesURL ?? root.giftsUrl ?? null;

  return {
    startDate,
    endDate,
    progressPercent,
    rows,
    page,
    pages,
    total,
    prizesUrl,
  };
}

export async function createOrder(token, payload) {
  if (!token) return null;
  const data = await fetchApi('/order', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data?.data ?? data ?? null;
}

export async function getMyOrders(token, params = {}) {
  if (!token) return { data: [], total: 0 };
  const search = new URLSearchParams();
  if (params.page) search.set('page', String(params.page));
  if (params.limit) search.set('limit', String(params.limit));
  if (params.status) search.set('status', String(params.status));
  if (params.lang) search.set('lang', String(params.lang));
  const qs = search.toString();
  const data = await fetchApi(`/order${qs ? `?${qs}` : ''}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const list = data?.data ?? data?.items ?? (Array.isArray(data) ? data : []);
  const total = data?.total ?? list.length;
  return { data: Array.isArray(list) ? list : [], total };
}

export async function getOrderDetail(token, orderId) {
  if (!token || !orderId) return null;
  const data = await fetchApi(`/order/${orderId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data?.data ?? data ?? null;
}
