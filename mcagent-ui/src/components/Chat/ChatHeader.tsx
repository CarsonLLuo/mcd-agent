import { Menu } from 'lucide-react';

export function ChatHeader() {
  return (
    <header className="bg-white/95 backdrop-blur border-b border-gray-100 p-4 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-[#FFC72C] rounded-full flex items-center justify-center text-[#DA291C] font-bold shadow-sm">
          M
        </div>
        <div>
          <h1 className="font-bold text-gray-900 text-lg leading-tight">McAgent</h1>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span className="text-xs text-gray-500">在线</span>
          </div>
        </div>
      </div>
      <button className="p-2 hover:bg-gray-50 rounded-full text-gray-600">
        <Menu size={24} />
      </button>
    </header>
  );
}
