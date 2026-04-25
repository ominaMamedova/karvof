const clients = [
  { name: 'Alex Johnson', telegram: '@username', phone: '+998 99 456 78 90', total: '920,000 so\'m' },
  { name: 'Emily Davis', telegram: '@username', phone: '+998 99 876 54 32', total: '1,100,000 so\'m' },
  { name: 'Jessica White', telegram: '@username', phone: '+998 99 654 32 10', total: '1,020,000 so\'m' },
];

export default function AdminClientsPage() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0B0F0E]">Mijozlar</h1>
        <div className="flex gap-2">
          <input
            type="search"
            placeholder="Qidirish ⌘K"
            className="px-4 py-2 rounded-lg border border-[#E4E9EE] focus:outline-none focus:ring-2 focus:ring-[#1E4C2F]/30"
          />
          <button className="px-4 py-2 border border-[#E4E9EE] rounded-lg text-sm font-medium hover:bg-[#F9F9F9]">
            Export
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E4E9EE] overflow-hidden">
        <div className="p-4 border-b border-[#E4E9EE]">
          <p className="text-sm text-[#818B9C]">Mijozlar soni: 12,329 ta (+3.2% o&apos;tgan oyga nisbatan)</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F9F9F9]">
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Mijoz</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Telegram</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Telefon</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Jami xaridlar</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c, i) => (
                <tr key={i} className="border-t border-[#E4E9EE] hover:bg-[#F9F9F9]">
                  <td className="p-4 font-medium">{c.name}</td>
                  <td className="p-4 text-[#818B9C]">{c.telegram}</td>
                  <td className="p-4">{c.phone}</td>
                  <td className="p-4 font-medium">{c.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
