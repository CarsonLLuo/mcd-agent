import React from 'react';
import { motion } from 'motion/react';
import { Ticket, Check, Clock } from 'lucide-react';
import { Coupon } from '../../types';

interface CouponWidgetProps {
  coupons: Coupon[];
  onClaim: (id: string) => void;
}

export const CouponWidget: React.FC<CouponWidgetProps> = ({ coupons, onClaim }) => {
  return (
    <div className="w-full max-w-md space-y-3">
      {coupons.map((coupon) => (
        <motion.div
          key={coupon.couponId}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative flex bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 min-h-28"
        >
          {/* Left Side: Image */}
          <div className="w-28 min-w-28 bg-white border-r border-gray-100 relative flex items-center justify-center p-2">
            {coupon.imageUrl ? (
              <img
                src={coupon.imageUrl}
                alt={coupon.title}
                className="w-full h-full object-contain"
                loading="lazy"
              />
            ) : (
              <div className="text-xs text-gray-400">暂无图片</div>
            )}
            <div className="absolute top-0 left-0 bg-[#DA291C] text-white text-[10px] px-1.5 py-0.5 rounded-br-lg">
              麦麦省
            </div>
          </div>

          {/* Right Side: Content */}
          <div className="flex-1 p-3.5 flex flex-col justify-between relative">
            {/* Cutout circles for ticket effect */}
            <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-[#F9F9F9] rounded-full"></div>
            
            <div>
              <h4 className="font-bold text-gray-900 line-clamp-2 leading-snug">{coupon.title}</h4>
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                <Clock size={10} /> 有效期至 {coupon.validity}
              </p>
            </div>

            <div className="flex justify-between items-end">
              <div className="text-[#DA291C] font-bold text-lg">
                <span className="text-xs">¥</span>{coupon.price}
              </div>
              
              {coupon.status === 'claimed' ? (
                <button disabled className="px-3 py-1 bg-gray-100 text-gray-400 text-xs rounded-full flex items-center gap-1">
                  <Check size={12} /> 已领取
                </button>
              ) : coupon.status === 'unavailable' ? (
                <button disabled className="px-3 py-1 bg-gray-100 text-gray-400 text-xs rounded-full flex items-center gap-1">
                  <Check size={12} /> 已使用
                </button>
              ) : (
                <button
                  onClick={() => onClaim(coupon.couponId)}
                  className="px-3 py-1 bg-[#FFC72C] text-black font-medium text-xs rounded-full hover:bg-[#ffcf4b] transition-colors"
                >
                  立即领取
                </button>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
