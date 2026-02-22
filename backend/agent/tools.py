"""
LangChain 工具封装 - 将 MCP 工具包装为 LangChain Tool
"""
from langchain.tools import BaseTool
from pydantic import BaseModel, Field
from typing import Dict, Any, Type, Optional
from mcp.client import MCDMCPClient
import json


class MCPToolInput(BaseModel):
    """MCP 工具输入参数"""
    toolName: str = Field(description="要调用的 MCP 工具名称")
    arguments: Dict[str, Any] = Field(
        default_factory=dict,
        description="传给工具的参数对象，无参数时传空对象"
    )


class MCPTool(BaseTool):
    """
    LangChain 包装的 MCP 工具
    将麦当劳 MCP 的所有工具统一封装为一个 LangChain Tool
    """
    name: str = "call_mcp_tool"
    description: str = """调用麦当劳 MCP 的指定工具，覆盖点餐、优惠券、订单、积分、活动、营养等能力。

可用工具列表：
- list-nutrition-foods: 餐品营养信息列表
- delivery-query-addresses: 获取用户可配送地址列表
- delivery-create-address: 新增配送地址
- query-store-coupons: 查询用户在当前门店可用券
- query-meals: 查询当前门店可售卖的餐品列表（需要 storeCode 和 beCode）
- query-meal-detail: 查询餐品详情（需要 code, storeCode, beCode）
- calculate-price: 商品价格计算
- create-order: 创建外送订单（需要 storeCode, beCode, items）
- query-order: 查询订单详情
- campaign-calendar: 活动日历查询工具
- available-coupons: 麦麦省券列表查询
- auto-bind-coupons: 麦麦省一键领券
- query-my-coupons: 我的优惠券查询
- query-my-account: 我的积分查询
- mall-points-products: 积分兑换商品列表
- mall-product-detail: 积分兑换商品详情
- mall-create-order: 积分兑换商品下单
- now-time-info: 获取当前时间信息
"""
    args_schema: Type[BaseModel] = MCPToolInput
    mcp_client: MCDMCPClient
    return_direct: bool = False

    def _run(self, toolName: str, arguments: Optional[Dict[str, Any]] = None) -> str:
        """同步调用（LangChain 要求实现）"""
        import asyncio
        return asyncio.run(self._arun(toolName, arguments))

    async def _arun(self, toolName: str, arguments: Optional[Dict[str, Any]] = None) -> str:
        """异步调用 MCP 工具"""
        if arguments is None:
            arguments = {}

        print(f"\n{'='*80}")
        print(f"🔧 LangChain 调用工具: {toolName}")
        print(f"📥 输入参数:")
        print(json.dumps(arguments, ensure_ascii=False, indent=2))

        try:
            result = await self.mcp_client.call_tool(toolName, arguments)

            if result.is_error:
                error_msg = f"工具调用失败: {result.text}"
                print(f"❌ {error_msg}")
                print(f"{'='*80}\n")
                return error_msg

            # 优先返回结构化数据
            if result.structured:
                output = json.dumps(result.structured, ensure_ascii=False, indent=2)
                print(f"📤 返回结构化数据:")
                print(output[:500] + ("..." if len(output) > 500 else ""))
            else:
                output = result.text
                print(f"📤 返回文本:")
                print(output[:500] + ("..." if len(output) > 500 else ""))

            print(f"{'='*80}\n")
            return output

        except Exception as e:
            error_msg = f"工具调用异常: {str(e)}"
            print(f"❌ {error_msg}")
            print(f"{'='*80}\n")
            return error_msg
