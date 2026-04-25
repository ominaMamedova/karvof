const transfers = [
  { seller: 'Farhodbek Ismoilov', amount: '540,200 so\'m', status: 'O\'tkazildi', date: 'Nov 30, 2023' },
  { seller: 'Jasurbek Qodirov', amount: '512,500 so\'m', status: 'Kutmoqda', date: 'Nov 30, 2023' },
];

export default function AdminTransfersPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0B0F0E] mb-6">O&apos;tkazmalar</h1>

      <div className="flex flex-wrap gap-2 mb-4">
        <button className="px-3 py-1.5 rounded-lg text-sm font-medium text-[#818B9C] hover:bg-[#F9F9F9]">Pul so&apos;rovlari</button>
        <button className="px-3 py-1.5 rounded-lg text-sm font-medium text-[#818B9C] hover:bg-[#F9F9F9]">To&apos;lovlar tarixi</button>
      </div>

      <div className="bg-white rounded-xl border border-[#E4E9EE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F9F9F9]">
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Sotuvchi</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Miqdori</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Holati</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Sana</th>
              </tr>
            </thead>
            <tbody>
              {transfers.map((t, i) => (
                <tr key={i} className="border-t border-[#E4E9EE] hover:bg-[#F9F9F9]">
                  <td className="p-4 font-medium">{t.seller}</td>
                  <td className="p-4">{t.amount}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs ${t.status === 'O\'tkazildi' ? 'bg-[#1D9E34]/10 text-[#1D9E34]' : 'bg-[#E04124]/10 text-[#E04124]'}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="p-4 text-[#818B9C]">{t.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
