const news = [
  { title: 'Sotuvchimisiz? Unda adminlar guruhiga qoshiling!', date: '7-yanvar, 2025', status: 'Rejalangan' },
  { title: 'Sotuvchimisiz? Unda adminlar guruhiga qoshiling!', date: '8-yanvar, 2025', status: 'Yuborildi' },
];

export default function AdminNewsPage() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0B0F0E]">Yangiliklar</h1>
        <button className="px-4 py-2 bg-[#1E4C2F] text-white rounded-lg text-sm font-medium hover:bg-[#257E34]">
          Yangilik qo&apos;shish
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#E4E9EE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F9F9F9]">
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Yangilik sarlavhasi</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Chop etish sanasi</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Holat</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {news.map((n, i) => (
                <tr key={i} className="border-t border-[#E4E9EE] hover:bg-[#F9F9F9]">
                  <td className="p-4 font-medium">{n.title}</td>
                  <td className="p-4 text-[#818B9C]">{n.date}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded text-xs bg-[#1E4C2F]/10 text-[#1E4C2F]">{n.status}</span>
                  </td>
                  <td className="p-4 flex gap-2">
                    <button className="text-[#1E4C2F] hover:underline text-sm">Tahrirlash</button>
                    <button className="text-[#E04124] hover:underline text-sm">O&apos;chirish</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
