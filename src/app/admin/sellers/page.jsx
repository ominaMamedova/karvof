const sellers = [
  { name: 'Alex Johnson', telegram: '@username', phone: '+998 99 456 78 90', total: '920,000 so\'m' },
  { name: 'Emily Davis', telegram: '@username', phone: '+998 99 876 54 32', total: '1,100,000 so\'m' },
];

export default function AdminSellersPage() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0B0F0E]">Sotuvchilar</h1>
        <button className="px-4 py-2 border border-[#E4E9EE] rounded-lg text-sm font-medium hover:bg-[#F9F9F9]">
          Export
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#E4E9EE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F9F9F9]">
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Sotuvchi</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Telegram</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Telefon</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Jami xaridlar</th>
              </tr>
            </thead>
            <tbody>
              {sellers.map((s, i) => (
                <tr key={i} className="border-t border-[#E4E9EE] hover:bg-[#F9F9F9]">
                  <td className="p-4 font-medium">{s.name}</td>
                  <td className="p-4 text-[#818B9C]">{s.telegram}</td>
                  <td className="p-4">{s.phone}</td>
                  <td className="p-4 font-medium">{s.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
