import Link from 'next/link';

const products = [
  { id: 1, name: 'G502 X Lightspeed Wireless Gaming Mouse', price: 1325000, stock: 1367, status: 'Reklama' },
  { id: 2, name: 'Logitech G435 Gaming Headset', price: 1325000, stock: 1367, status: 'Reklama' },
  { id: 3, name: 'G535 Lightspeed Wireless Gaming Headset', price: 1325000, stock: 1367, status: 'Reklama' },
];

export default function AdminProductsPage() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0B0F0E]">Maxsulotlar</h1>
        <div className="flex gap-2">
          <button className="px-4 py-2 border border-[#E4E9EE] rounded-lg text-sm font-medium hover:bg-[#F9F9F9]">
            Export
          </button>
          <Link
            href="/admin/products/new"
            className="px-4 py-2 bg-[#1E4C2F] text-white rounded-lg text-sm font-medium hover:bg-[#257E34]"
          >
            Maxsulot qo&apos;shish
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E4E9EE] overflow-hidden">
        <div className="p-4 border-b border-[#E4E9EE]">
          <input
            type="search"
            placeholder="Qidirish ⌘K"
            className="w-full max-w-sm px-4 py-2 rounded-lg border border-[#E4E9EE] focus:outline-none focus:ring-2 focus:ring-[#1E4C2F]/30"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F9F9F9]">
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Maxsulot</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Narxi</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Zaxira</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Holat</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t border-[#E4E9EE] hover:bg-[#F9F9F9]">
                  <td className="p-4 font-medium">{p.name}</td>
                  <td className="p-4">{p.price.toLocaleString()} so&apos;m</td>
                  <td className="p-4">{p.stock} ta</td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded text-xs bg-[#1E4C2F]/10 text-[#1E4C2F]">{p.status}</span>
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
