export function formatPrice(price) {
  if (price === undefined || price === null) return "0";
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export const PLACEHOLDER_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect fill='%23f1f1f1' width='300' height='300'/%3E%3Ctext fill='%23818B9C' font-family='sans-serif' font-size='18' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3EMahsulot%3C/text%3E%3C/svg%3E";

export function formatPhone(phone) {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length >= 9) {
    return `+998 ${cleaned.slice(-9, -6)} ${cleaned.slice(-6, -3)} ${cleaned.slice(-3)}`;
  }
  return phone;
}
