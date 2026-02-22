export interface NutritionInfo {
  productName: string;
  nutritionDescription: string | null;
  energyKj: number;
  energyKcal: number;
  protein: number;
  fat: number;
  carbohydrate: number;
  sodium: number;
  calcium: number;
}

export interface Address {
  addressId: string;
  contactName: string;
  phone: string;
  fullAddress: string;
  storeCode: string;
  storeName: string;
  beCode: string;
}

export interface Coupon {
  couponId: string;
  couponCode: string;
  title: string;
  tradeDateTime?: string;
  products?: {
    productCode: string;
    productName: string;
  }[];
  status?: 'claimed' | 'unclaimed' | 'unavailable'; // For UI state
  imageUrl?: string;
  price?: string; // For display
  validity?: string;
}

export interface Meal {
  code: string;
  name: string;
  currentPrice: string;
  tags?: string[];
  imageUrl?: string; // Added for UI
}

export interface Category {
  name: string;
  meals: Meal[];
  daypart: number;
}

export interface OrderItem {
  productName: string;
  quantity: number;
  price: string;
  comboItemList?: {
    itemName: string;
    itemQuantity: number;
  }[];
}

export interface OrderDetail {
  orderId: string;
  orderStatus: string;
  storeName: string;
  storeAddress?: string;
  orderProductList: OrderItem[];
  totalAmount: string;
  realTotalAmount: string;
  deliveryInfo: {
    deliveryType: string;
    deliveryAddress: string;
    customerNickname: string;
    mobilePhone: string;
  };
  createTime: string;
}

export interface PointProduct {
  spuName: string;
  spuId: number;
  skuId: number;
  spuImage: string;
  point: string;
  upTime: string;
  downTime: string;
}

export interface UserPoints {
  availablePoint: string;
  accumulativePoint: string;
  frozenPoint: string;
  usedPoint: string;
}

export interface CalendarEvent {
  eventType: number;
  title: string;
  subTitle?: string;
  price?: string;
  imageUrl?: string;
}

export interface CalendarDay {
  date: string;
  dateText: string;
  today: boolean;
  eventCount: number;
  events: CalendarEvent[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  type?: 'text' | 'menu' | 'coupons' | 'order' | 'address' | 'points' | 'nutrition' | 'calendar' | 'tool';
  data?: any;
  timestamp: Date;
}

export type ToolCallStatus = 'running' | 'success' | 'error';

export interface ToolCallData {
  toolName: string;
  status: ToolCallStatus;
  detail?: string;
}
