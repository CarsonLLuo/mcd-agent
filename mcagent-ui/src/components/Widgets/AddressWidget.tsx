import React from 'react';
import { MapPin, Plus, Navigation, CheckCircle2, ChevronRight } from 'lucide-react';
import { Address } from '../../types';

interface AddressWidgetProps {
  addresses: Address[];
  selectedAddressId?: string;
  onSelect: (id: string) => void;
}

export const AddressWidget: React.FC<AddressWidgetProps> = ({ addresses, selectedAddressId, onSelect }) => {
  return (
    <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
      <div className="p-4 border-b border-gray-50 flex justify-between items-center">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          <MapPin size={18} className="text-[#DA291C]" />
          配送地址
        </h3>
        <button className="text-xs text-blue-600 font-medium flex items-center gap-1">
          <Plus size={14} /> 新增
        </button>
      </div>

      <div className="divide-y divide-gray-50">
        {addresses.map((addr) => {
          const isSelected = addr.addressId === selectedAddressId;
          return (
            <div
              key={addr.addressId}
              className={`p-4 cursor-pointer transition-colors ${isSelected ? 'bg-[#FFF8EC]' : 'hover:bg-gray-50'}`}
              onClick={() => onSelect(addr.addressId)}
            >
              <div className="flex justify-between items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 truncate">{addr.fullAddress}</div>
                  <div className="text-sm text-gray-500 mt-0.5">
                    {addr.contactName} <span className="mx-1">·</span> {addr.phone}
                  </div>
                  <div className="mt-1.5 flex items-center gap-1 text-xs text-gray-400">
                    <Navigation size={10} />
                    <span>配送门店：{addr.storeName}</span>
                  </div>
                </div>
                <div className="flex-shrink-0 mt-0.5">
                  {isSelected
                    ? <CheckCircle2 size={20} className="text-[#DA291C]" />
                    : <ChevronRight size={20} className="text-gray-300" />
                  }
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
