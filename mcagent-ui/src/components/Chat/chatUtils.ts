import { ChatMessage, Address } from '../../types';
import { type ChatHistoryItem } from '../../api/client';

export function toChatHistory(messages: ChatMessage[], selectedAddress?: Address | null): ChatHistoryItem[] {
  const history = messages
    .filter((item) => item.content)
    .map((item) => ({
      role: (item.role === 'agent' ? 'assistant' : 'user') as ChatHistoryItem['role'],
      content: item.content
    }))
    .slice(-20);

  if (selectedAddress?.storeCode) {
    history.push({
      role: 'assistant',
      content: `【当前上下文】用户已选择配送地址：${selectedAddress.fullAddress}，对应门店：${selectedAddress.storeName}（storeCode: ${selectedAddress.storeCode}，beCode: ${selectedAddress.beCode}）。后续涉及门店、点餐、菜单等操作请直接使用该门店信息，无需再次询问。`
    });
  }

  return history;
}

export function buildToolDetail(toolName: string, data: any) {
  if (toolName === 'available-coupons' && Array.isArray(data)) {
    return `返回 ${data.length} 张可领取优惠券`;
  }

  if (toolName === 'query-my-coupons') {
    const count = Number(data?.totalCount || 0);
    return `卡包优惠券 ${count} 张`;
  }

  if (toolName === 'auto-bind-coupons') {
    const success = Number(data?.successCount || 0);
    const failed = Number(data?.failedCount || 0);
    return `成功 ${success}，失败 ${failed}`;
  }

  if (toolName === 'delivery-query-addresses') {
    const count = Array.isArray(data?.addresses) ? data.addresses.length : 0;
    return `获取地址 ${count} 个`;
  }

  if (toolName === 'query-meals') {
    const categories = Array.isArray(data?.categories) ? data.categories.length : 0;
    return `菜单分类 ${categories} 个`;
  }

  if (toolName === 'campaign-calendar') {
    const days = Array.isArray(data?.dailyList) ? data.dailyList.length : 0;
    return `活动日期 ${days} 天`;
  }

  return '工具调用完成';
}

export function generateId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}
