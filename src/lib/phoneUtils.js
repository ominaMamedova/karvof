/** +998... formatga yaqinlashtirish (bo'shliqlarni olib tashlash) */
export function normalizeUzPhone(raw) {
  let p = String(raw ?? '')
    .trim()
    .replace(/\s/g, '');
  if (!p) return '';
  if (p.startsWith('+998')) {
    return p.length >= 13 ? p : '';
  }
  if (p.startsWith('998')) {
    p = `+${p}`;
  } else if (/^9\d{8}$/.test(p)) {
    p = `+998${p}`;
  } else if (/^\d{9,12}$/.test(p)) {
    p = `+998${p}`;
  }
  if (!p.startsWith('+')) p = `+${p}`;
  if (!/^\+998\d{9}$/.test(p)) return '';
  return p;
}

/** Backend `password` maydoni uchun — foydalanuvchi kiritmaydi */
export function randomOpaquePassword() {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const a = new Uint8Array(32);
    crypto.getRandomValues(a);
    return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
}
