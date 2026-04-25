export default function AdminBannersPage() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0B0F0E]">Bannerlar</h1>
        <button className="px-4 py-2 bg-[#1E4C2F] text-white rounded-lg text-sm font-medium hover:bg-[#257E34]">
          Banner qo&apos;shish
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {['Desktop', 'Tablet', 'Mobile'].map((device) => (
          <div key={device} className="bg-white rounded-xl border border-[#E4E9EE] p-4">
            <div className="aspect-video bg-[#F9F9F9] rounded-lg mb-4 flex items-center justify-center text-[#818B9C] text-sm">
              {device} banner
            </div>
            <div className="flex gap-2">
              <button className="text-[#1E4C2F] hover:underline text-sm">Tahrirlash</button>
              <button className="text-[#E04124] hover:underline text-sm">O&apos;chirish</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
