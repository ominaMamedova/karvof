const categories = [
  { name: 'Mobil telefonlar', subcategories: ['Gaming Accessories', 'Office Electronics', 'Travel Accessories'] },
  { name: 'Sport jihozlari', subcategories: ['Electronics', 'Home Appliances', 'Furniture'] },
];

export default function AdminCategoriesPage() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0B0F0E]">Kategoriyalar</h1>
        <button className="px-4 py-2 bg-[#1E4C2F] text-white rounded-lg text-sm font-medium hover:bg-[#257E34]">
          Kategoriya qo&apos;shish
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#E4E9EE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F9F9F9]">
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Nomi</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Sub kategoriyalar</th>
                <th className="text-left p-4 font-medium text-[#0B0F0E]">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c, i) => (
                <tr key={i} className="border-t border-[#E4E9EE] hover:bg-[#F9F9F9]">
                  <td className="p-4 font-medium">{c.name}</td>
                  <td className="p-4 text-[#818B9C]">{c.subcategories.join(', ')}</td>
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
