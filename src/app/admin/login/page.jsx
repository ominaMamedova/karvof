import Link from 'next/link';

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9F9F9] px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-[#1E4C2F]">KARVO</Link>
          <p className="text-[#818B9C] mt-2">Admin paneliga kirish</p>
        </div>

        <form className="bg-white rounded-xl border border-[#E4E9EE] p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-[#0B0F0E] mb-2">Telefon</label>
            <input
              type="tel"
              placeholder="+998 _ _ _ _ _ _ _ _ _"
              className="w-full px-4 py-3 rounded-lg border border-[#E4E9EE] focus:outline-none focus:ring-2 focus:ring-[#1E4C2F]/30"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0B0F0E] mb-2">Parol</label>
            <input
              type="password"
              placeholder="Parol"
              className="w-full px-4 py-3 rounded-lg border border-[#E4E9EE] focus:outline-none focus:ring-2 focus:ring-[#1E4C2F]/30"
            />
          </div>

          <Link href="/forgot-password" className="block text-sm text-[#1E4C2F] hover:underline">
            Parolni unutdingizmi?
          </Link>

          <button
            type="submit"
            className="w-full py-3 bg-[#1E4C2F] text-white font-medium rounded-lg hover:bg-[#257E34] transition-colors"
          >
            Login
          </button>
        </form>

        <p className="mt-6 text-center">
          <Link href="/" className="text-[#818B9C] hover:text-[#1E4C2F] text-sm">
            Bosh sahifaga qaytish
          </Link>
        </p>
      </div>
    </div>
  );
}
