export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-[#0B0F0E] mb-8">Biz bilan aloqa</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl border border-[#E4E9EE] p-6">
          <h2 className="text-lg font-semibold text-[#0B0F0E] mb-4">Telefon</h2>
          <a href="tel:+998998427979" className="text-[#1E4C2F] font-medium text-lg hover:underline">
            +998 99 842 79 79
          </a>
        </div>
        <div className="bg-white rounded-xl border border-[#E4E9EE] p-6">
          <h2 className="text-lg font-semibold text-[#0B0F0E] mb-4">Manzil</h2>
          <p className="text-[#313736]">
            Toshkent, Chilonzor, Muqimiy
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#E4E9EE] p-6">
          <h2 className="text-lg font-semibold text-[#0B0F0E] mb-4">Telegram</h2>
          <p className="text-[#313736]">@Karvo_uz</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E4E9EE] p-6">
          <h2 className="text-lg font-semibold text-[#0B0F0E] mb-4">Ish vaqti</h2>
          <p className="text-[#313736]">Dushanba - Yakshanba: 9:00 - 21:00</p>
        </div>
      </div>
    </div>
  );
}
