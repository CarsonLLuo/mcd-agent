import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info, ShoppingBag, Plus, Minus, ShoppingCart } from 'lucide-react';
import { Category, Meal } from '../../types';

interface CartItem {
  meal: Meal;
  quantity: number;
}

interface MenuWidgetProps {
  categories: Category[];
  storeName?: string;
  onOrder: (text: string) => void;
}

export const MenuWidget: React.FC<MenuWidgetProps> = ({ categories, storeName, onOrder }) => {
  const [cart, setCart] = useState<Record<string, CartItem>>({});

  const addToCart = (meal: Meal) => {
    setCart((prev) => {
      const existing = prev[meal.code];
      return {
        ...prev,
        [meal.code]: { meal, quantity: (existing?.quantity ?? 0) + 1 }
      };
    });
  };

  const removeFromCart = (meal: Meal) => {
    setCart((prev) => {
      const existing = prev[meal.code];
      if (!existing || existing.quantity <= 1) {
        const next = { ...prev };
        delete next[meal.code];
        return next;
      }
      return { ...prev, [meal.code]: { ...existing, quantity: existing.quantity - 1 } };
    });
  };

  const cartItems = (Object.values(cart) as CartItem[]).filter((item) => item.quantity > 0);
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.meal.currentPrice || '0') * item.quantity,
    0
  );

  const handleOrder = () => {
    if (cartItems.length === 0) return;
    const itemsJson = JSON.stringify(
      cartItems.map((item) => ({
        productCode: item.meal.code,
        quantity: item.quantity,
        name: item.meal.name
      }))
    );
    const lines = cartItems.map((item) => `${item.meal.name} x${item.quantity}`).join('、');
    onOrder(`我选好了，帮我下单：${lines}\n\n商品信息：${itemsJson}`);
  };

  return (
    <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
      <div className="bg-[#DA291C] p-4 text-white flex justify-between items-center">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <ShoppingBag size={20} />
          门店菜单
        </h3>
        {storeName && (
          <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{storeName}</span>
        )}
      </div>

      <div className="max-h-[400px] overflow-y-auto p-4 space-y-6">
        {categories.map((category, idx) => (
          <div key={idx}>
            <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
              <span className="w-1 h-4 bg-[#FFC72C] rounded-full"></span>
              {category.name}
            </h4>
            <div className="grid grid-cols-1 gap-3">
              {category.meals.map((meal) => {
                const qty = cart[meal.code]?.quantity ?? 0;
                return (
                  <div
                    key={meal.code}
                    className={`p-3.5 rounded-xl border transition-all bg-white ${
                      qty > 0 ? 'border-[#FFC72C] shadow-md' : 'border-gray-100'
                    }`}
                  >
                    <div className="flex flex-col gap-2">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <h5 className="font-medium text-gray-900 leading-snug">{meal.name}</h5>
                          <span className="shrink-0 text-[10px] text-gray-500 bg-gray-50 border border-gray-200 rounded px-1.5 py-0.5">
                            {meal.code}
                          </span>
                        </div>
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {meal.tags?.map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] px-1.5 py-0.5 bg-red-50 text-red-600 rounded border border-red-100"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="font-bold text-[#DA291C]">¥{meal.currentPrice}</span>
                        <div className="flex items-center gap-2">
                          <AnimatePresence>
                            {qty > 0 && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.7 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.7 }}
                                className="flex items-center gap-1.5"
                              >
                                <button
                                  onClick={() => removeFromCart(meal)}
                                  className="w-6 h-6 rounded-full border border-gray-300 text-gray-600 flex items-center justify-center"
                                >
                                  <Minus size={12} />
                                </button>
                                <span className="text-sm font-semibold w-4 text-center">{qty}</span>
                              </motion.div>
                            )}
                          </AnimatePresence>
                          <button
                            onClick={() => addToCart(meal)}
                            className="w-6 h-6 rounded-full bg-[#FFC72C] text-black flex items-center justify-center shadow-sm"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {totalCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="border-t border-gray-100 p-3 bg-white flex items-center gap-3"
          >
            <div className="relative">
              <ShoppingCart size={22} className="text-gray-700" />
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#DA291C] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {totalCount}
              </span>
            </div>
            <div className="flex-1">
              <span className="font-bold text-gray-900">¥{totalPrice.toFixed(2)}</span>
              <span className="text-xs text-gray-400 ml-1">共 {totalCount} 件</span>
            </div>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={handleOrder}
              className="px-4 py-2 bg-[#DA291C] text-white text-sm font-bold rounded-full shadow-sm hover:bg-[#b01e14] transition-colors"
            >
              去下单 🍟
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};


interface NutritionWidgetProps {
  data: any[];
}

export const NutritionWidget: React.FC<NutritionWidgetProps> = ({ data }) => {
  return (
    <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
      <div className="bg-emerald-600 p-3 text-white flex items-center gap-2">
        <Info size={18} />
        <span className="font-bold">营养成分表</span>
      </div>
      <div className="p-0 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 font-medium">
            <tr>
              <th className="p-3">餐品</th>
              <th className="p-3">热量</th>
              <th className="p-3">蛋白质</th>
              <th className="p-3">脂肪</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((item, idx) => (
              <tr key={idx} className="hover:bg-gray-50">
                <td className="p-3 font-medium text-gray-900">{item.productName}</td>
                <td className="p-3 text-gray-600">{item.energyKcal} kcal</td>
                <td className="p-3 text-gray-600">{item.protein}g</td>
                <td className="p-3 text-gray-600">{item.fat}g</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
