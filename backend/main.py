"""
MCDAgent - Python + LangChain 版本
FastAPI 后端入口
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import uvicorn
import os
from dotenv import load_dotenv

from mcp.client import MCDMCPClient
from agent.mcd_agent import create_mcd_agent

# 加载环境变量
load_dotenv()

app = FastAPI(title="MCD Agent API", version="2.0.0")

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 全局 MCP 客户端
mcp_client = MCDMCPClient(
    url=os.getenv("MCD_MCP_URL", "https://mcp.mcd.cn/mcp-servers/mcd-mcp"),
    token=os.getenv("MCD_MCP_TOKEN", ""),
    market_id=os.getenv("MCD_MARKET_ID", "1")
)

# 全局 Agent
agent_executor = create_mcd_agent(
    mcp_client=mcp_client,
    api_key=os.getenv("AIHUBMIX_API_KEY", ""),
    base_url=os.getenv("AIHUBMIX_BASE_URL", "https://aihubmix.com/v1"),
    model=os.getenv("AIHUBMIX_MODEL", "gemini-3-flash-preview")
)


# ============ Pydantic 模型 ============

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    text: str
    history: List[ChatMessage] = []

class ChatResponse(BaseModel):
    text: str
    traces: List[Dict[str, Any]] = []
    widgets: List[Dict[str, Any]] = []

class MCPCallRequest(BaseModel):
    name: str
    args: Dict[str, Any] = {}


# ============ API 路由 ============

@app.get("/api/health")
async def health_check():
    """健康检查"""
    return {
        "status": "ok",
        "mcp_configured": bool(os.getenv("MCD_MCP_TOKEN")),
        "ai_configured": bool(os.getenv("AIHUBMIX_API_KEY")),
        "version": "2.0.0-python"
    }


@app.get("/api/tools")
async def list_tools():
    """获取 MCP 工具列表"""
    try:
        tools = await mcp_client.list_tools()
        return {"tools": tools}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/mcp/call")
async def call_mcp_tool(request: MCPCallRequest):
    """直接调用 MCP 工具"""
    try:
        result = await mcp_client.call_tool(request.name, request.args)
        return {
            "name": result.name,
            "isError": result.is_error,
            "text": result.text,
            "structured": result.structured
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Agent 对话接口"""
    try:
        print(f"\n{'='*80}")
        print(f"💬 用户消息: {request.text}")
        print(f"📚 历史记录: {len(request.history)} 条")
        print(f"{'='*80}\n")

        # 调用 Agent
        result = await agent_executor.ainvoke({
            "input": request.text
        })

        response_text = result.get("output", "")

        # 打印完整结果用于调试
        print(f"🔍 Agent 完整结果: {result}")

        print(f"\n{'='*80}")
        print(f"🤖 Agent 回复: {response_text[:200]}...")
        print(f"{'='*80}\n")

        # TODO: 解析 widgets（从 intermediate_steps 提取）
        widgets = []
        traces = []

        return ChatResponse(
            text=response_text,
            traces=traces,
            widgets=widgets
        )

    except Exception as e:
        print(f"❌ 错误: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ============ 启动服务 ============

if __name__ == "__main__":
    port = int(os.getenv("PORT", 3088))
    print(f"\n🚀 启动 MCD Agent 服务...")
    print(f"📍 地址: http://localhost:{port}")
    print(f"📖 文档: http://localhost:{port}/docs\n")

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=port,
        log_level="info"
    )
