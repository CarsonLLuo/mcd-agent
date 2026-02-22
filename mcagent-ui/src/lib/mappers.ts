import type {
  Address,
  CalendarDay,
  CalendarEvent,
  Category,
  Coupon,
  Meal,
  NutritionInfo,
  PointProduct,
  UserPoints
} from '../types';

export function mapAvailableCoupons(data: any[]): Coupon[] {
  return (Array.isArray(data) ? data : []).map((item, index) => ({
    couponId: String(item.couponId || `available-${index}`),
    couponCode: String(item.couponCode || ''),
    title: String(item.couponName || '未命名优惠券'),
    status: mapCouponStatus(item.label, item.couponStatus),
    imageUrl: item.couponImage || '',
    price: parsePrice(item.couponName),
    validity: item.tradeEndDate || '以券详情为准'
  }));
}

export function mapMyCoupons(data: any): Coupon[] {
  const coupons = Array.isArray(data?.coupons) ? data.coupons : [];
  return coupons.map((item: any, index: number) => ({
    couponId: String(item.id || `my-${index}`),
    couponCode: String(item.code || ''),
    title: String(item.title || item.subtitle || '未命名优惠券'),
    status: 'claimed' as const,
    imageUrl: item.image || item.bigImage || '',
    price: parsePrice(item.title),
    validity: item.datetimeText || item.tradeEndDate || '以券详情为准'
  }));
}

export function mapClaimCoupons(data: any): Coupon[] {
  const successCoupons = Array.isArray(data?.successCoupons) ? data.successCoupons : [];
  return successCoupons.map((item: any, index: number) => ({
    couponId: String(item.couponId || `claim-${index}`),
    couponCode: String(item.couponCode || ''),
    title: String(item.couponName || '已领取优惠券'),
    status: 'claimed',
    imageUrl: item.couponImage || '',
    price: parsePrice(item.couponName),
    validity: '已领取'
  }));
}

export function mapAddresses(data: any): Address[] {
  const addresses = Array.isArray(data?.addresses) ? data.addresses : [];
  return addresses.map((item: any) => ({
    addressId: String(item.addressId || ''),
    contactName: String(item.contactName || ''),
    phone: String(item.phone || ''),
    fullAddress: String(item.fullAddress || ''),
    storeCode: String(item.storeCode || ''),
    storeName: String(item.storeName || ''),
    beCode: String(item.beCode || '')
  }));
}

export function mapMenu(data: any): Category[] {
  const categories = Array.isArray(data?.categories) ? data.categories : [];
  const mealsMap = data?.meals && typeof data.meals === 'object' ? data.meals : {};

  return categories.map((category: any) => {
    const mealRefs = Array.isArray(category.meals) ? category.meals : [];
    const meals: Meal[] = mealRefs.map((mealRef: any) => {
      const code = String(mealRef.code || '');
      const details = mealsMap[code] || {};
      const imageUrl = pickImageUrl(details, mealRef);
      return {
        code,
        name: String(details.name || mealRef.name || code || '未命名餐品'),
        currentPrice: String(details.currentPrice || mealRef.currentPrice || '--'),
        tags: toTags(mealRef.tags ?? details.tags),
        imageUrl
      };
    });

    return {
      name: String(category.name || '分类'),
      daypart: Number(category.daypart || 0),
      meals
    };
  });
}

export function mapPoints(data: any): UserPoints {
  return {
    availablePoint: String(data?.availablePoint || '0'),
    accumulativePoint: String(data?.accumulativePoint || '0'),
    frozenPoint: String(data?.frozenPoint || '0'),
    usedPoint: String(data?.usedPoint || '0')
  };
}

export function mapCalendar(data: any): CalendarDay[] {
  const dailyList = Array.isArray(data?.dailyList) ? data.dailyList : [];

  return dailyList.map((day: any) => {
    const rawEvents = Array.isArray(day.events) ? day.events : [];
    const events: CalendarEvent[] = rawEvents.slice(0, 6).map((event: any) => ({
      eventType: Number(event?.eventType ?? -1),
      title: pickEventTitle(event),
      subTitle: pickEventSubtitle(event),
      price: normalizePrice(event?.price),
      imageUrl: pickCalendarImage(event)
    }));

    return {
      date: String(day?.date || ''),
      dateText: String(day?.dateText || ''),
      today: Boolean(day?.today),
      eventCount: rawEvents.length,
      events
    };
  });
}

export function mapPointProducts(data: any[]): PointProduct[] {
  return (Array.isArray(data) ? data : []).map((item: any) => ({
    spuName: String(item.spuName || '未命名商品'),
    spuId: Number(item.spuId || 0),
    skuId: Number(item.skuId || 0),
    spuImage: String(item.spuImage || ''),
    point: String(item.point || item.points || '0'),
    upTime: String(item.upTime || ''),
    downTime: String(item.downTime || '')
  }));
}

export function parseNutritionData(data: any): NutritionInfo[] {
  if (Array.isArray(data)) {
    return data as NutritionInfo[];
  }

  if (typeof data !== 'string') {
    return [];
  }

  const lines = data
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const contentLines = lines.filter((line) => !line.startsWith('[') && line.includes(','));
  return contentLines.map((line) => {
    const cols = line.split(',').map((x) => x.trim());
    return {
      productName: cols[0] || '未知餐品',
      nutritionDescription: cols[1] && cols[1] !== 'null' ? cols[1] : null,
      energyKj: toNumber(cols[2]),
      energyKcal: toNumber(cols[3]),
      protein: toNumber(cols[4]),
      fat: toNumber(cols[5]),
      carbohydrate: toNumber(cols[6]),
      sodium: toNumber(cols[7]),
      calcium: toNumber(cols[8])
    };
  });
}

function mapCouponStatus(label?: string, couponStatus?: string): Coupon['status'] {
  const text = `${label || ''}${couponStatus || ''}`;
  if (text.includes('已领')) {
    return 'claimed';
  }
  if (text.includes('可')) {
    return 'unclaimed';
  }
  return 'unavailable';
}

function parsePrice(name: any): string {
  const source = String(name || '');
  const match = source.match(/(\d+(?:\.\d+)?)/);
  return match ? match[1] : '--';
}

function toNumber(value: any): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function toTags(value: any): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => String(item || '').trim()).filter(Boolean);
}

function pickImageUrl(...sources: any[]): string {
  const keys = [
    'imageUrl',
    'image',
    'thumbnail',
    'thumb',
    'cover',
    'coverImage',
    'picUrl',
    'picture',
    'productImage',
    'icon'
  ];

  for (const source of sources) {
    if (!source || typeof source !== 'object') {
      continue;
    }

    for (const key of keys) {
      const value = source[key];
      if (typeof value === 'string' && /^https?:\/\//.test(value.trim())) {
        return value.trim();
      }
    }
  }

  return '';
}

function pickEventTitle(event: any): string {
  const candidates = [
    event?.activityTitle,
    event?.activitySubTitle,
    event?.articleDto?.title,
    event?.button?.text
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  return `活动类型 ${event?.eventType ?? '-'}`;
}

function pickEventSubtitle(event: any): string {
  const candidates = [
    event?.activitySubTitle,
    event?.articleDto?.content
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      const text = candidate.replace(/\s+/g, ' ').trim();
      return text.length > 42 ? `${text.slice(0, 42)}...` : text;
    }
  }

  return '';
}

function normalizePrice(value: any): string | undefined {
  const text = String(value ?? '').trim();
  if (!text || text === '0') {
    return undefined;
  }
  return text;
}

function pickCalendarImage(event: any): string {
  const candidates = [
    event?.activityBgImg,
    event?.couponImage,
    Array.isArray(event?.articleDto?.imgList) ? event.articleDto.imgList[0] : '',
    event?.articleDto?.cover
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && /^https?:\/\//.test(candidate.trim())) {
      return candidate.trim();
    }
  }

  return '';
}
