import React from 'react';
import { User } from 'lucide-react';
import { motion } from 'motion/react';
import { ChatMessage, Address, ToolCallData } from '../../types';
import { MenuWidget, NutritionWidget } from '../Widgets/MenuWidget';
import { CouponWidget } from '../Widgets/CouponWidget';
import { AddressWidget } from '../Widgets/AddressWidget';
import { OrderWidget } from '../Widgets/OrderWidget';
import { PointsWidget } from '../Widgets/PointsWidget';
import { CalendarWidget } from '../Widgets/CalendarWidget';
import { ToolCallWidget } from '../Widgets/ToolCallWidget';

interface MessageBubbleProps {
  key?: React.Key;
  msg: ChatMessage;
  selectedAddressId?: string;
  selectedStoreName?: string;
  onClaimCoupon: () => void;
  onSelectAddress: (address: Address) => void;
  onOrder: (text: string) => void;
}

export function MessageBubble({ msg, selectedAddressId, selectedStoreName, onClaimCoupon, onSelectAddress, onOrder }: MessageBubbleProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.6 }}
      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
        <div
          className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold shadow-sm ${
            msg.role === 'agent' ? 'bg-[#DA291C] text-white' : 'bg-gray-200 text-gray-600'
          }`}
        >
          {msg.role === 'agent' ? 'M' : <User size={14} />}
        </div>

        <div className="space-y-2">
          {msg.content && (
            <div
              className={`p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-gray-900 text-white rounded-tr-none'
                  : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
              }`}
            >
              {msg.content}
            </div>
          )}

          {msg.type === 'menu' && (
            <MenuWidget categories={msg.data} storeName={selectedStoreName} onOrder={onOrder} />
          )}
          {msg.type === 'coupons' && (
            <CouponWidget coupons={msg.data} onClaim={onClaimCoupon} />
          )}
          {msg.type === 'address' && (
            <AddressWidget
              addresses={msg.data}
              selectedAddressId={selectedAddressId}
              onSelect={(addressId) => {
                const found = (msg.data as Address[]).find((item) => item.addressId === addressId);
                if (found) {
                  onSelectAddress(found);
                }
              }}
            />
          )}
          {msg.type === 'order' && <OrderWidget order={msg.data} />}
          {msg.type === 'points' && <PointsWidget points={msg.data.points} products={msg.data.products} />}
          {msg.type === 'nutrition' && <NutritionWidget data={msg.data} />}
          {msg.type === 'calendar' && <CalendarWidget days={msg.data} />}
          {msg.type === 'tool' && <ToolCallWidget data={msg.data as ToolCallData} />}
        </div>
      </div>
    </motion.div>
  );
}
