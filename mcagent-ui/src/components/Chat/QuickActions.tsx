import { useMemo } from 'react';
import { motion } from 'motion/react';
import { Ticket, MapPin, ShoppingBag, Gift, Flame, CalendarDays } from 'lucide-react';

interface QuickActionsProps {
  activeAction: string | null;
  disabled: boolean;
  onAction: (action: string) => void;
}

export function QuickActions({ activeAction, disabled, onAction }: QuickActionsProps) {
  const quickActions = useMemo(
    () => [
      { icon: <Ticket size={14} />, label: '可领券', action: 'available' },
      { icon: <Ticket size={14} />, label: '一键领券', action: 'claim' },
      { icon: <Gift size={14} />, label: '我的优惠券', action: 'myCoupons' },
      { icon: <MapPin size={14} />, label: '配送地址', action: 'addresses' },
      { icon: <ShoppingBag size={14} />, label: '门店菜单', action: 'menu' },
      { icon: <Gift size={14} />, label: '我的积分', action: 'points' },
      { icon: <Flame size={14} />, label: '营养信息', action: 'nutrition' },
      { icon: <CalendarDays size={14} />, label: '活动日历', action: 'calendar' }
    ],
    []
  );

  return (
    <div className="px-4 pb-2 pt-1 flex gap-2 overflow-x-auto no-scrollbar bg-gradient-to-t from-white via-white/95 to-transparent backdrop-blur-sm">
      {quickActions.map((btn, idx) => (
        <motion.button
          key={idx}
          whileTap={{ scale: 0.96 }}
          onClick={() => onAction(btn.action)}
          disabled={disabled}
          className={`flex items-center gap-1.5 px-3 py-2 border rounded-full text-xs font-medium whitespace-nowrap transition-all shadow-sm ${
            activeAction === btn.action
              ? 'bg-[#FFF4E0] border-[#FFC72C] text-[#8C4B00]'
              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300'
          } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          {btn.icon}
          {btn.label}
        </motion.button>
      ))}
    </div>
  );
}
