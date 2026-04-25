export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-[#3D5BF6]/20 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-[#3D5BF6] border-t-transparent rounded-full animate-spin"></div>
      </div>
      <p className="mt-6 text-sm font-bold text-[#0B0F0E] animate-pulse uppercase tracking-[0.2em]">
        Yuklanmoqda...
      </p>
    </div>
  );
}
