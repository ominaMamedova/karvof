import Link from 'next/link';

const stats = [
  { label: 'Savdo', value: '80,310,000 so&apos;m', change: '+3.2%', sub: "so&apos;nggi 30 kun ichida" },
  { label: 'Foydalanuvchilar', value: '224,840', change: '+2.4%' },
  { label: 'Buyurtmalar', value: '246', change: '+8.6%', sub: "so&apos;nggi 30 kunga nisbatan" },
];

export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0B0F0E] mb-2">Xush kelibsiz, Admin</h1>
      <p className="text-[#818B9C] mb-8">16 May, 2025</p>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.map(({ label, value, change, sub }) => (
          <div key={label} className="bg-white rounded-xl border border-[#E4E9EE] p-6">
            <p className="text-sm text-[#818B9C] mb-1">{label}</p>
            <p className="text-2xl font-bold text-[#0B0F0E]">{value}</p>
            <p className="text-sm text-[#1D9E34] mt-1">{change}</p>
            {sub && <p className="text-xs text-[#818B9C] mt-1">{sub}</p>}
          </div>
        ))}
      </div>

      {/* Quick links - mobile */}
      <div className="lg:hidden mb-8">
        <h2 className="text-lg font-semibold text-[#0B0F0E] mb-4">Boshqaruv</h2>
        <div className="grid grid-cols-2 gap-2">
          <Link href="/admin/products" className="p-4 bg-white rounded-xl border border-[#E4E9EE] text-sm font-medium hover:border-[#1E4C2F]">
            Maxsulotlar
          </Link>
          <Link href="/admin/orders" className="p-4 bg-white rounded-xl border border-[#E4E9EE] text-sm font-medium hover:border-[#1E4C2F]">
            Buyurtmalar
          </Link>
          <Link href="/admin/clients" className="p-4 bg-white rounded-xl border border-[#E4E9EE] text-sm font-medium hover:border-[#1E4C2F]">
            Mijozlar
          </Link>
          <Link href="/admin/sellers" className="p-4 bg-white rounded-xl border border-[#E4E9EE] text-sm font-medium hover:border-[#1E4C2F]">
            Sotuvchilar
          </Link>
        </div>
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-xl border border-[#E4E9EE] overflow-hidden">
        <div className="p-4 border-b border-[#E4E9EE] flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-[#0B0F0E]">So&apos;nggi buyurtmalar</h2>
          <Link href="/admin/orders" className="text-sm text-[#1E4C2F] font-medium hover:underline">
            Barchasini ko&apos;rish
          </Link>
        </div>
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
              {[
                { id: '#26669', date: '7-yanvar, 2025', client: 'Olly Shroeder', status: 'Topshirilgan', amount: '1,090,000 so&apos;m' },
                { id: '#26670', date: '8-yanvar, 2025', client: 'Zaid Shvarts', status: 'Topshirilgan', amount: '1,020,000 so&apos;m' },
                { id: '#26671', date: '9-yanvar, 2025', client: 'Yulius Vonn', status: 'Yetkazilmoqda', amount: '1,050,000 so&apos;m' },
              ].map((row) => (
                <tr key={row.id} className="border-t border-[#E4E9EE] hover:bg-[#F9F9F9]">
                  <td className="p-4 font-medium">{row.id}</td>
                  <td className="p-4 text-[#818B9C]">{row.date}</td>
                  <td className="p-4">{row.client}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded text-xs font-medium bg-[#1D9E34]/10 text-[#1D9E34]">
                      {row.status}
                    </span>
                  </td>
                  <td className="p-4 font-medium">{row.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
