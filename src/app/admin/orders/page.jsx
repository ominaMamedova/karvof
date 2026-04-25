const orders = [
  { id: '#26669', date: '7-yanvar, 2025', client: 'Olly Shroeder', phone: '+998 95 678 90 12', status: 'Topshirilgan', amount: '1,090,000 so\'m' },
  { id: '#26670', date: '8-yanvar, 2025', client: 'Zaid Shvarts', phone: '+998 97 890 12 34', status: 'Yetkazilmoqda', amount: '1,020,000 so\'m' },
  { id: '#26671', date: '9-yanvar, 2025', client: 'Yulius Vonn', phone: '+998 92 345 67 89', status: 'Jarayonda', amount: '1,050,000 so\'m' },
];

export default function AdminOrdersPage() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0B0F0E]">Buyurtmalar</h1>
        <button className="px-4 py-2 border border-[#E4E9EE] rounded-lg text-sm font-medium hover:bg-[#F9F9F9]">
          Export
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button className="px-3 py-1.5 rounded-lg text-sm font-medium bg-[#1E4C2F] text-white">Barchasi</button>
        <button className="px-3 py-1.5 rounded-lg text-sm font-medium text-[#818B9C] hover:bg-[#F9F9F9]">Jarayonda</button>
        <button className="px-3 py-1.5 rounded-lg text-sm font-medium text-[#818B9C] hover:bg-[#F9F9F9]">Yetkazilmoqda</button>
        <button className="px-3 py-1.5 rounded-lg text-sm font-medium text-[#818B9C] hover:bg-[#F9F9F9]">Topshirilgan</button>
      </div>

      <div className="bg-white rounded-xl border border-[#E4E9EE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F9F9F9]">
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Buyurtma raqami</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Sana</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Mijoz</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Holat</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Miqdor</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-[#E4E9EE] hover:bg-[#F9F9F9]">
                  <td className="p-4 font-medium">{o.id}</td>
                  <td className="p-4 text-[#818B9C]">{o.date}</td>
                  <td className="p-4">
                    <p className="font-medium">{o.client}</p>
                    <p className="text-xs text-[#818B9C]">{o.phone}</p>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded text-xs font-medium bg-[#1D9E34]/10 text-[#1D9E34]">
                      {o.status}
                    </span>
                  </td>
                  <td className="p-4 font-medium">{o.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
