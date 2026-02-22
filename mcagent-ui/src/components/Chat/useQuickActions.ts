import { useCallback, useState } from 'react';
import { Address } from '../../types';
import { callMcpTool } from '../../api/client';
import {
  mapAddresses,
  mapAvailableCoupons,
  mapCalendar,
  mapClaimCoupons,
  mapMenu,
  mapMyCoupons,
  mapPointProducts,
  mapPoints,
  parseNutritionData
} from '../../lib/mappers';
import { buildToolDetail } from './chatUtils';
import type { useChat } from './useChat';

type ChatActions = Pick<
  ReturnType<typeof useChat>,
  'pushToolCallMessage' | 'updateToolCallMessage' | 'pushAgentMessage' | 'pushWidgetMessage' | 'setIsTyping'
>;

export function useQuickActions(chat: ChatActions) {
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);

  const callMcpToolWithStatus = useCallback(
    async (toolName: string, args: Record<string, any>) => {
      const messageId = chat.pushToolCallMessage({
        toolName: `mcd-mcp · ${toolName}`,
        status: 'running'
      });

      try {
        const result = await callMcpTool(toolName, args);
        chat.updateToolCallMessage(messageId, {
          status: 'success',
          detail: buildToolDetail(toolName, result?.structured?.data)
        });
        return result;
      } catch (error) {
        chat.updateToolCallMessage(messageId, {
          status: 'error',
          detail: (error as Error).message
        });
        throw error;
      }
    },
    [chat]
  );

  const ensureAddress = useCallback(async (): Promise<Address | null> => {
    if (selectedAddress?.storeCode && selectedAddress?.beCode) {
      return selectedAddress;
    }

    const result = await callMcpToolWithStatus('delivery-query-addresses', {});
    const addresses = mapAddresses(result.structured?.data || {});
    if (addresses.length > 0) {
      setSelectedAddress(addresses[0]);
      return addresses[0];
    }

    return null;
  }, [selectedAddress, callMcpToolWithStatus]);

  const handleQuickAction = useCallback(
    async (action: string) => {
      chat.setIsTyping(true);
      setActiveAction(action);
      try {
        switch (action) {
          case 'available': {
            const result = await callMcpToolWithStatus('available-coupons', {});
            const coupons = mapAvailableCoupons(result.structured?.data || []);
            chat.pushWidgetMessage('coupons', coupons, `当前可领取优惠券 ${coupons.length} 张。`);
            break;
          }

          case 'claim': {
            const confirmed = window.confirm('确认执行一键领券？这会触发真实领券。');
            if (!confirmed) {
              break;
            }
            const result = await callMcpToolWithStatus('auto-bind-coupons', {});
            const coupons = mapClaimCoupons(result.structured?.data || {});
            const successCount = result.structured?.data?.successCount || coupons.length;
            const failedCount = result.structured?.data?.failedCount || 0;
            chat.pushWidgetMessage('coupons', coupons, `领券完成：成功 ${successCount}，失败 ${failedCount}。`);
            break;
          }

          case 'myCoupons': {
            const result = await callMcpToolWithStatus('query-my-coupons', { page: '1', pageSize: '30' });
            const coupons = mapMyCoupons(result.structured?.data || {});
            chat.pushWidgetMessage('coupons', coupons, `卡包中共 ${coupons.length} 张券（当前页）。`);
            break;
          }

          case 'addresses': {
            const result = await callMcpToolWithStatus('delivery-query-addresses', {});
            const addresses = mapAddresses(result.structured?.data || {});
            if (addresses.length > 0) {
              setSelectedAddress(addresses[0]);
              chat.pushWidgetMessage('address', addresses, `已获取 ${addresses.length} 个配送地址，默认使用第一个门店。`);
            } else {
              chat.pushAgentMessage('当前没有可用配送地址，可先通过"新增地址"流程补充。');
            }
            break;
          }

          case 'menu': {
            const address = await ensureAddress();
            if (!address) {
              chat.pushAgentMessage('当前没有可用地址，无法查询门店菜单。请先点击"配送地址"。');
              break;
            }

            const result = await callMcpToolWithStatus('query-meals', {
              storeCode: address.storeCode,
              beCode: address.beCode
            });
            const categories = mapMenu(result.structured?.data || {});
            chat.pushWidgetMessage('menu', categories, `已加载 ${address.storeName || '当前门店'} 菜单。`);
            break;
          }

          case 'points': {
            const account = await callMcpToolWithStatus('query-my-account', {});
            const products = await callMcpToolWithStatus('mall-points-products', {});
            chat.pushWidgetMessage(
              'points',
              {
                points: mapPoints(account.structured?.data || {}),
                products: mapPointProducts(products.structured?.data || [])
              },
              '已更新积分信息和可兑换商品。'
            );
            break;
          }

          case 'nutrition': {
            const result = await callMcpToolWithStatus('list-nutrition-foods', {});
            const nutrition = parseNutritionData(result.structured?.data);
            chat.pushWidgetMessage('nutrition', nutrition, `已获取 ${nutrition.length} 条营养信息。`);
            break;
          }

          case 'calendar': {
            const now = await callMcpToolWithStatus('now-time-info', {});
            const specifiedDate = now.structured?.data?.date;
            const args =
              typeof specifiedDate === 'string' && specifiedDate
                ? { specifiedDate }
                : {};
            const result = await callMcpToolWithStatus('campaign-calendar', args);
            const days = mapCalendar(result.structured?.data || {});
            chat.pushWidgetMessage('calendar', days, `已更新麦麦日历（${specifiedDate || '当前月份'}）。`);
            break;
          }

          default:
            chat.pushAgentMessage('暂不支持该快捷操作。');
        }
      } catch (error) {
        chat.pushAgentMessage(`操作失败：${(error as Error).message}`);
      } finally {
        chat.setIsTyping(false);
        setActiveAction(null);
      }
    },
    [chat, callMcpToolWithStatus, ensureAddress]
  );

  return {
    activeAction,
    selectedAddress,
    setSelectedAddress,
    handleQuickAction
  };
}
