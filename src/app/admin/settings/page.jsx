export default function AdminSettingsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0B0F0E] mb-8">Boshqaruv</h1>

      <div className="space-y-8 max-w-2xl">
        <section className="bg-white rounded-xl border border-[#E4E9EE] p-6">
          <h2 className="text-lg font-semibold text-[#0B0F0E] mb-4">Umumiy sozlamalar</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#0B0F0E] mb-2">Interfeys tili</label>
              <select className="w-full px-4 py-3 rounded-lg border border-[#E4E9EE] focus:outline-none focus:ring-2 focus:ring-[#1E4C2F]/30">
                <option>O&apos;zbek</option>
                <option>Русский</option>
                <option>English</option>
              </select>
            </div>
            <button className="px-6 py-2 bg-[#1E4C2F] text-white font-medium rounded-lg hover:bg-[#257E34]">
              Saqlash
            </button>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-[#E4E9EE] p-6">
          <h2 className="text-lg font-semibold text-[#0B0F0E] mb-4">Integratsiyalar</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#0B0F0E] mb-2">Telegram bot tokeni</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-lg border border-[#E4E9EE] focus:outline-none focus:ring-2 focus:ring-[#1E4C2F]/30"
              />
              <p className="text-xs text-[#818B9C] mt-1">Telegramda Bot Father dan olingan bot tokenini bu yerga joylang</p>
            </div>
            <button className="px-6 py-2 bg-[#1E4C2F] text-white font-medium rounded-lg hover:bg-[#257E34]">
              Saqlash
            </button>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-[#E4E9EE] p-6">
          <h2 className="text-lg font-semibold text-[#0B0F0E] mb-4">Adminlar ro&apos;yxati</h2>
          <div className="space-y-3">
            {['Jamshid', 'Dilmurod', 'Sardor'].map((name, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-[#F1F1F1] last:border-0">
                <div>
                  <p className="font-medium">{name}</p>
                  <p className="text-sm text-[#818B9C]">+998 99 812 56 78</p>
                </div>
                <div className="flex gap-2">
                  <button className="text-[#1E4C2F] hover:underline text-sm">Tahrirlash</button>
                  <button className="text-[#E04124] hover:underline text-sm">O&apos;chirish</button>
                </div>
              </div>
            ))}
          </div>
          <button className="mt-4 px-4 py-2 border border-[#1E4C2F] text-[#1E4C2F] rounded-lg text-sm font-medium hover:bg-[#1E4C2F]/5">
            Admin qo&apos;shish
          </button>
        </section>
      </div>
    </div>
  );
}
