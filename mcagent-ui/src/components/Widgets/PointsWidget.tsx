import React from 'react';
import { Gift, Star } from 'lucide-react';
import { UserPoints, PointProduct } from '../../types';

interface PointsWidgetProps {
  points: UserPoints;
  products: PointProduct[];
}

export const PointsWidget: React.FC<PointsWidgetProps> = ({ points, products }) => {
  return (
    <div className="w-full max-w-md space-y-4">
      {/* Points Card */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-2xl"></div>
        <div className="relative z-10">
          <div className="text-xs opacity-70 uppercase tracking-wider mb-1">可用积分</div>
          <div className="text-4xl font-bold font-mono tracking-tight">{points.availablePoint}</div>
          <div className="mt-4 flex gap-4 text-xs opacity-60">
            <div>累计: {Number(points.accumulativePoint).toFixed(0)}</div>
            <div>即将过期: 0</div>
          </div>
        </div>
      </div>

      {/* Redeemable Items */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h4 className="font-bold text-gray-800 flex items-center gap-2">
            <Gift size={16} className="text-[#DA291C]" />
            超值兑换
          </h4>
          <span className="text-xs text-gray-500">查看全部 &gt;</span>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          {products.map((prod) => (
            <div key={prod.spuId} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex flex-col">
              <div className="aspect-square bg-gray-50 rounded-lg mb-3 overflow-hidden">
                <img src={prod.spuImage} alt={prod.spuName} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <h5 className="text-sm font-medium text-gray-900 line-clamp-2 mb-2">{prod.spuName}</h5>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[#DA291C] font-bold text-sm flex items-center gap-0.5">
                  {prod.point} <span className="text-[10px] font-normal text-gray-500">积分</span>
                </span>
                <button className="w-6 h-6 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs">
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
