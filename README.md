# KARVO Frontend (Next.js)

KARVO frontend — marketplace veb-ilovasi. Loyiha Figma dizayniga yaqin, `uz/ru/en` ko‘p tilli, mobil-first yondashuvda yozilgan va real backend API bilan ishlaydi.

Asosiy biznes oqimlar:
- katalog va qidiruv
- mahsulot kartasi va mahsulot detail
- savat va checkout
- foydalanuvchi profili (xaridor + sotuvchi bo‘linmalari)
- seller stream/statistika/target API

---

## 1) Stack

- `Next.js 16` (App Router)
- `React 19`
- `Tailwind CSS 4`
- Context API:
  - `AuthContext`
  - `CartContext`
  - `LanguageContext`
- REST API base: `https://karvo-production.up.railway.app`

---

## 2) Run

```bash
npm install
npm run dev
```

Local: [http://localhost:3000](http://localhost:3000)

Qo‘shimcha:
```bash
npm run lint
```

---

## 3) Papkalar arxitekturasi

- `src/app` — route/page’lar
  - public: home, categories, search, product, cart, checkout, static pages
  - profile: buyer + seller kabinet bo‘limlari
  - admin: admin UI bo‘limlari
- `src/components` — reusable UI komponentlar
- `src/context`
  - `AuthContext.jsx` — token/user/login/logout, auth modal holati
  - `CartContext.jsx` — savat state va localStorage bilan sinxron
  - `LanguageContext.jsx` — til boshqaruvi
- `src/lib/api.js` — API wrapper + endpoint funksiyalar
- `src/lib/translations.js` — `uz/ru/en` text dictionary

---

## 4) API ishlash qoidasi

`fetchApi(endpoint, options)` default:
- `cache: "no-store"`
- `Content-Type: application/json`
- `Accept: application/json`

Muhim:
- `res.ok === false` bo‘lsa `null` qaytaradi
- ba’zi endpointlar alohida `fetch` bilan ishlatiladi (masalan address create/update, password change) — backend xatoni foydalanuvchiga aniq ko‘rsatish uchun

---

## 5) API funksiyalar (amaldagi)

### Public/Katalog
- `getCategories(lang)` -> `GET /category`
- `getProducts(params, lang)` -> `GET /product`
- `getProduct(id, lang)` -> `GET /product/{id}`
- `getBanners(lang)` -> `GET /banner`

### Auth/User
- `loginWithPassword(payload)` -> `POST /auth/login`
- `registerUser(payload)` -> `POST /auth/register`
- `getMe(token)` -> `GET /auth/me`
- `updateMyProfile(token, payload)` -> `PATCH /user/me`
- `changeMyPassword(token, payload)` -> bir nechta endpoint fallback bilan:
  - `/user/me/password`
  - `/user/change-password`
  - `/auth/change-password`
  - `/auth/password/change`
  - `/user/password`
  - method fallback: `PATCH`, `POST`

### Address
- `getAddressRegions(lang)` -> `GET /addresses/regions`
- `getClientAddresses(token)` -> `GET /client/addresses`
- `createClientAddress(token, payload)` -> `POST /client/addresses`
- `updateClientAddress(token, addressId, payload)` -> `PATCH` (fallback `PUT`) `/client/addresses/{id}`

### Order
- `createOrder(token, payload)` -> `POST /order`
- `getMyOrders(token, params)` -> `GET /order`
- `getOrderDetail(token, orderId)` -> `GET /order/{id}`

### Seller
- `getSellerOrderRequests(...)` -> `/seller/me/order-requests`
- `getSellerTransactionInfo(...)` -> `/seller/me/transaction/info`
- `getSellerTransactions(...)` -> `/seller/me/transactions`
- `getSellerContest(...)` -> `/seller/me/contest` (fallback `/contest/leaderboard`)
- `getSellerTargetApiDocumentation(...)` -> `/seller/me/target-api-docs`
- `getTargetApiDocumentation()` -> `/content/target-api`
- `getTargetOrderPostUrl()` -> default `API_BASE + /api/v1/shop/orders/target`

---

## 6) Auth, session, logout flow

`AuthContext`:
- localStorage:
  - `karvo_token`
  - `karvo_user`
- app ochilganda token bo‘lsa `getMe()` bilan user hydrate qiladi

`logout()`:
- `karvo_token` o‘chadi
- `karvo_user` o‘chadi
- `karvo_cart` ham o‘chadi
- `karvo:logout` browser event dispatch qilinadi (CartContext state’ni ham tozalash uchun)
- root’ga redirect: `/`

UI qoidalari:
- login bo‘lmagan userda profile private bo‘limlar ochilmaydi
- cart private guard bor (guest holatda “avval login qiling” chiqadi)

---

## 7) Savat, checkout va guest guard

### Savat (`/cart`)
- login bo‘lmagan user:
  - cart kontent ko‘rinmaydi
  - login CTA chiqadi
- login bo‘lgan user:
  - cart items
  - summary
  - checkout continue
  - similar products

### CartContext
- `karvo_cart` bilan sinxron
- `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`
- logout event (`karvo:logout`) bo‘lganda state darhol `[]` ga tushadi

### Checkout
- address validation:
  - region
  - district
  - street
  - postal code
- order submit -> `createOrder`
- success -> cart clear + success route

---

## 8) Profile bo‘limlari (buyer)

Route’lar:
- `/profile/orders`
- `/profile/addresses`
- `/profile/info`
- `/profile/password`

### Orders
- real order API
- detail enrich (zarur joylarda)

### Addresses (muhim update)
- fake/default kartochka olib tashlangan
- agar manzil mavjud bo‘lsa forma defaultda yopiq
- faqat `Tahrirlash` bosilganda forma ochiladi
- save/create va edit/update alohida ishlaydi
- update qilganda eski manzil real backendda o‘zgaradi

### Info
- `PATCH /user/me` bilan saqlanadi
- cancel bo‘lsa user’dagi joriy qiymatga reset bo‘ladi

### Password
- endi faqat UI emas, real API so‘rov bor
- validatsiya:
  - maydonlar bo‘sh emas
  - min uzunlik
  - confirm mos
- success/error userga ko‘rsatiladi
- accessibility uchun hidden `username` field qo‘shilgan

---

## 9) Profile bo‘limlari (seller)

Seller linklar:
- Dashboard
- Market
- Oqim
- Statistika
- To‘lovlar
- So‘rovlar
- Konkurs
- Target API
- Ma’lumotlarim
- Parolni o‘zgartirish

Asosiy data endpointlar seller bo‘limlarda real API’dan olinadi.

---

## 10) Responsive va Figma-ga yaqinlashtirish (so‘nggi ishlanmalar)

Quyidagi sahifalar mobil dizayn bo‘yicha qayta ishlangan:
- Header (mobile menu, search, auth-state bo‘yicha holatlar)
- Footer (mobile spacing/typography)
- Home banner/categories/products
- Search/Categories page (mobile sort + filter panel, breadcrumb update)
- Product detail (mobile spacing, tabs, action block)
- Cart (mobile card/list/summaries)
- Profile pages (button layout, auth/private behavior)

Muhim responsive qoidalar:
- ko‘p joylarda `max-md:max-w-[327px]` pattern
- mobile’da yirik CTA’lar, yengil border/radius
- drawer/filter overlaylar fixed positioning bilan

---

## 11) Header/Menu xulqi

- login bo‘lmagan user:
  - mobile menu’da profile/order/address bo‘limlari ochilmaydi
  - login/register CTA chiqadi
- login bo‘lgan user:
  - profile linklar ko‘rinadi
  - logoutda confirm so‘raladi

Desktop header:
- profile icon faqat login bo‘lganda ko‘rinadi

---

## 12) Translation tizimi (`uz/ru/en`)

Barcha yangi UX matnlar translation dictionary orqali ishlatiladi:
- menu login required title/desc
- profile login required message
- cart login required title/desc
- address save/update success/fail
- password change success/fail/min-length

Prinsip:
- hardcoded matnlar minimal
- UI’da `t('key')` ishlatiladi

---

## 13) Route xaritasi

### Public
- `/`
- `/categories`, `/categories/[id]`
- `/search`
- `/product/[id]`
- `/cart`
- `/checkout`
- `/login`, `/register`
- `/about`, `/faq`, `/terms`, `/privacy`, `/offerta`, `/contact`

### Profile
- `/profile`
- `/profile/orders`
- `/profile/addresses`
- `/profile/info`
- `/profile/password`
- `/profile/market`
- `/profile/stream`
- `/profile/statistics`
- `/profile/payments`
- `/profile/requests`
- `/profile/contest`
- `/profile/target-api`

### Admin
- `/admin/*`

---

## 14) Saqlanadigan ma’lumotlar

localStorage:
- `karvo_token`
- `karvo_user`
- `karvo_cart`
- `karvo_lang`

Cookie:
- `karvo_lang` (server-side language read uchun)

---

## 15) Known cheklovlar

- Card payment gateway to‘liq integratsiya qilinmagan (checkoutda naqd oqimi asosiy)
- Password change endpoint backend deploymentga qarab farq qilishi mumkin (shu sabab client fallback ko‘p variantni sinaydi)
- Ba’zi admin bo‘limlar hali to‘liq API-driven emas

---

## 16) Tezkor debug checklist

- Login holati noto‘g‘ri bo‘lsa:
  - `karvo_token`, `karvo_user` localStorage tekshiring
- Savat logoutdan keyin qolsa:
  - `karvo_cart` va `karvo:logout` event ishlashini tekshiring
- Address save/update ishlamasa:
  - network’da `/client/addresses` va `/client/addresses/{id}` response body tekshiring
- Password change ishlamasa:
  - response message’ni tekshiring (UI’da ko‘rinadi)
  - backend qaysi endpointni qabul qilayotganini tasdiqlang

---

## 17) Seller kabinet: sahifalar bo‘yicha aniq UI xulq-atvori

Quyidagi qoidalar sotuvchi kabinetidagi asosiy sahifalar uchun amaldagi front-end xulqni tushuntiradi.

### `To'lovlar` (`/profile/payments`)
- Header ostida 4 ta summary karta ko‘rinadi:
  - ID raqamingiz
  - Jarayonda
  - Balans
  - To‘lab berildi
- Mobil ko‘rinishda (responsive):
  - breadcrumb’dan keyin kartalar ketma-ket blok sifatida chiqadi
  - `Pul o‘tkazish` tugmasi kartalar ostida ko‘rinadi
  - `To‘lovlar tarixi` sarlavhasi mobilda yashirilgan
- Desktop ko‘rinishda:
  - kartalar yuqori panelda (oldingi joylashuv) turadi
  - `Pul o‘tkazish` tugmasi jadval kartasi header qismida turadi
- Jadval ustunlari:
  - Sana
  - Hisob raqam
  - Summa
  - Holat
  - Xabar
- Jadval satrlari backend response’ga mos `pending/completed/failed/unknown` holatlarga ajratiladi.
- Pagination ko‘rinishi 5 betgacha tugmalar + ko‘p betda ellipsis formatida ishlaydi.

### `So‘rovlar` (`/profile/requests`)
- So‘rovlar jadvali bir nechta ustundan iborat bo‘lib, sotuvchi order-request oqimlarini ko‘rsatadi.
- Mobilda ham to‘liq jadval qolgan (gorizontal scroll xatti-harakatiga ko‘ra sahifaga qarab boshqariladi).
- Holat qiymatlari backend status’dan normalize qilinadi (`pending`, `answered`, `unknown`).

### `Oqimlar` (`/profile/stream`)
- Har bir oqim kartasida:
  - mahsulot preview rasmi
  - nom va foyda
  - checkbox sozlamalar (hududsiz / operatorsiz)
  - oqim havolasi
- Rasm o‘lchami mobil dizayn bo‘yicha 80x80 ga moslangan.
- Copy va delete ikonkalari rasm qatorida ko‘rinadi, o‘lchami 40x40.
- `Copy` bosilganda foydalanuvchiga feedback matn chiqadi (`Buferga nusxalandi` yoki xato holati).

### `Statistika` (`/profile/statistics`)
- Davr select’i (`Kunlik/Haftalik/Oylik/Yillik`) sahifa ichida alohida ko‘rinadi.
- Mobilda jadval gorizontal surilish bilan to‘liq ustunlarni ko‘rsatadi.
- Birinchi ustun nomi `Sotuvchi`.
- `Foyda` ustunida valyuta suffiksi ko‘rsatish/ko‘rsatmaslik sahifadagi joriy UI talabiga ko‘ra boshqarilgan.

### `Market` (`/profile/market`)
- Mahsulot kartalari Figmaga yaqin o‘lchamda:
  - karta max kengligi ~327px
  - rasm kvadrat preview (`aspect-square`)
  - action tugmalar pastda parallel joylashgan
- Kartada asosiy nom va narxdan tashqari qo‘shimcha maydonlar (`To'lov`, `Zaxirada`) chiqarilishi qo‘llab-quvvatlangan.

---

## 18) Tarjima va matn kalitlari bo‘yicha amaliy qoida

Loyiha `uz/ru/en` tillarda ishlaydi. UI o‘zgarish qilganda:
- `src/lib/translations.js` ichida barcha 3 til uchun kalit qo‘shish tavsiya etiladi
- yangi tugma, status yoki feedback matnlari hardcode bo‘lmasin
- mavjud kalitlar qayta ishlatilsa ustuvorlik beriladi (`sellerTargetCopied`, `sellerWithdraw`, `noData`, `loading`)

Tarjima kalitlari ishlatiladigan asosiy yo‘nalishlar:
- profile seller menu label’lari
- to‘lov/status xabarlari
- oqim/target API tugmalari
- jadval header va empty holat matnlari
#   k a r v o f  
 