import { motion } from 'motion/react';
import { Send, Mic } from 'lucide-react';

interface ChatInputProps {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onSend: () => void;
}

export function ChatInput({ value, disabled, onChange, onSend }: ChatInputProps) {
  return (
    <div className="p-4 bg-white/95 backdrop-blur border-t border-gray-100">
      <div className="flex items-center gap-2 bg-gray-100 p-1.5 rounded-full pl-4 transition-all focus-within:ring-2 focus-within:ring-[#FFC72C]/50 focus-within:bg-white">
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && onSend()}
          placeholder="描述你的需求，例如：帮我查下可用优惠券"
          className="flex-1 bg-transparent outline-none text-sm text-gray-900 placeholder-gray-500"
        />
        <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full transition-colors">
          <Mic size={20} />
        </button>
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={onSend}
          disabled={!value.trim() || disabled}
          className="p-2 bg-[#DA291C] text-white rounded-full hover:bg-[#b01e14] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
        >
          <Send size={18} />
        </motion.button>
      </div>
    </div>
  );
}
