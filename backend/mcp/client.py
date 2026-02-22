"""
MCP 客户端 - Python 版本
"""
from typing import Dict, Any, List, Optional
import httpx
from pydantic import BaseModel


class MCPToolResult(BaseModel):
    """MCP 工具调用结果"""
    name: str
    is_error: bool
    text: str
    structured: Optional[Dict[str, Any]] = None


class MCDMCPClient:
    """麦当劳 MCP 客户端"""

    def __init__(self, url: str, token: str, market_id: str = "1"):
        self.url = url
        self.token = token
        self.market_id = market_id
        self.rpc_id = 1

    async def call_tool(
        self, name: str, arguments: Optional[Dict[str, Any]] = None
    ) -> MCPToolResult:
        """调用 MCP 工具"""
        if arguments is None:
            arguments = {}

        print(f"\n{'─'*60}")
        print(f"🔧 MCP 调用: {name}")
        print(f"📥 参数: {arguments}")

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                self.url,
                json={
                    "jsonrpc": "2.0",
                    "id": self.rpc_id,
                    "method": "tools/call",
                    "params": {"name": name, "arguments": arguments},
                },
                headers={
                    "Authorization": f"Bearer {self.token}",
                    "mcd-market-id": self.market_id,
                    "Content-Type": "application/json",
                },
            )
            self.rpc_id += 1

            if not response.is_success:
                raise Exception(f"MCP HTTP {response.status_code}: {response.text}")

            data = response.json()

            if "error" in data:
                error = data["error"]
                raise Exception(
                    f"MCP Error {error.get('code', '')}: {error.get('message', 'unknown error')}"
                )

            result = data.get("result", {})
            content = result.get("content", [])

            # 提取文本内容
            text = "\n\n".join(
                [
                    item.get("text", "")
                    for item in content
                    if isinstance(item, dict) and "text" in item
                ]
            ).strip()

            structured = result.get("structuredContent")

            print(f"📤 结果: {'错误' if result.get('isError') else '成功'}")
            if structured:
                print(f"📊 结构化数据: {str(structured)[:100]}...")
            print(f"{'─'*60}\n")

            return MCPToolResult(
                name=name,
                is_error=bool(result.get("isError", False)),
                text=text,
                structured=structured,
            )

    async def list_tools(self) -> List[Dict[str, Any]]:
        """获取工具列表"""
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                self.url,
                json={"jsonrpc": "2.0", "id": self.rpc_id, "method": "tools/list", "params": {}},
                headers={
                    "Authorization": f"Bearer {self.token}",
                    "mcd-market-id": self.market_id,
                    "Content-Type": "application/json",
                },
            )
            self.rpc_id += 1

            data = response.json()

            if "error" in data:
                raise Exception(f"MCP Error: {data['error']}")

            return data.get("result", {}).get("tools", [])
