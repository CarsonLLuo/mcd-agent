import React from 'react';
import { motion } from 'motion/react';
import { Package, Clock, MapPin, ChevronRight, CreditCard } from 'lucide-react';
import { OrderDetail } from '../../types';

interface OrderWidgetProps {
  order: OrderDetail;
}

export const OrderWidget: React.FC<OrderWidgetProps> = ({ order }) => {
  return (
    <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-md border border-gray-100">
      {/* Header Status */}
      <div className="bg-gray-900 text-white p-4">
        <div className="flex justify-between items-center mb-1">
          <h3 className="font-bold text-lg">订单 {order.orderStatus}</h3>
          <span className="text-xs opacity-70">ID: {order.orderId.slice(-6)}</span>
        </div>
        <p className="text-sm opacity-80 flex items-center gap-1">
          <Clock size={14} /> 预计 15:10 送达
        </p>
        
        {/* Progress Bar */}
        <div className="mt-4 flex items-center gap-2">
          <div className="h-1 flex-1 bg-green-500 rounded-full"></div>
          <div className="h-1 flex-1 bg-green-500 rounded-full"></div>
          <div className="h-1 flex-1 bg-gray-600 rounded-full"></div>
          <div className="h-1 flex-1 bg-gray-600 rounded-full"></div>
        </div>
        <div className="flex justify-between text-[10px] mt-1 opacity-60">
          <span>已接单</span>
          <span>制作中</span>
          <span>配送中</span>
          <span>已送达</span>
        </div>
      </div>

      {/* Order Items */}
      <div className="p-4 bg-gray-50">
        <div className="space-y-3">
          {order.orderProductList.map((item, idx) => (
            <div key={idx} className="flex justify-between items-start">
              <div className="flex gap-3">
                <div className="w-6 h-6 bg-white rounded border border-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">
                  {item.quantity}x
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">{item.productName}</div>
                  {item.comboItemList?.map((sub, sIdx) => (
                    <div key={sIdx} className="text-xs text-gray-500">
                      + {sub.itemName}
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-sm font-medium">¥{item.price}</div>
            </div>
          ))}
        </div>
        
        <div className="mt-4 pt-3 border-t border-gray-200 flex justify-between items-center">
          <span className="text-sm text-gray-500">合计</span>
          <span className="text-lg font-bold text-gray-900">¥{order.realTotalAmount}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="p-3 bg-white border-t border-gray-100 flex gap-3">
        <button className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50">
          联系客服
        </button>
        <button className="flex-1 py-2.5 bg-[#FFC72C] rounded-xl text-sm font-bold text-black hover:bg-[#ffcf4b] shadow-sm">
          去支付
        </button>
      </div>
    </div>
  );
};
