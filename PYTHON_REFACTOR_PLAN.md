# MCDAgent Python + LangChain 重构方案

## 目标架构

```
MCDAgent/
├── backend/                    # Python 后端
│   ├── main.py                # FastAPI 入口
│   ├── agent/
│   │   ├── __init__.py
│   │   ├── mcd_agent.py       # LangChain Agent
│   │   └── tools.py           # MCP 工具封装
│   ├── mcp/
│   │   ├── __init__.py
│   │   └── client.py          # MCP 客户端
│   ├── api/
│   │   ├── __init__.py
│   │   └── routes.py          # API 路由
│   └── requirements.txt
├── mcagent-ui/                # React 前端（保持不变）
├── electron/                  # Electron 桌面应用
│   └── main.mjs              # 启动 Python 子进程
└── .env
```

## 技术栈

### 后端
- **FastAPI**: 现代 Python Web 框架（替代 Express）
- **LangChain**: Agent 框架
- **LangSmith**: 可观测性（可选）
- **MCP Python SDK**: 官方 MCP 客户端
- **Pydantic**: 数据验证和类型提示
- **uvicorn**: ASGI 服务器

### 前端
- 保持现有 React + TypeScript + Vite
- API 调用无需改动（接口保持兼容）

### 桌面应用
- Electron 启动 Python 子进程
- 通过 HTTP 与 Python 后端通信

---

## 重构步骤

### 阶段 1: 搭建 Python 后端基础（第 1 天）

#### 1.1 创建项目结构

```bash
mkdir backend
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

#### 1.2 安装依赖

```bash
pip install fastapi uvicorn langchain langchain-openai python-dotenv httpx pydantic
pip install mcp  # MCP Python SDK
```

#### 1.3 创建 FastAPI 应用

```python
# backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import router
import uvicorn

app = FastAPI(title="MCD Agent API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=3088)
```

---

### 阶段 2: 实现 MCP 客户端（第 1-2 天）

```python
# backend/mcp/client.py
from typing import Dict, Any, List
import httpx
from pydantic import BaseModel

class MCPToolResult(BaseModel):
    name: str
    is_error: bool
    text: str
    structured: Dict[str, Any] | None = None

class MCDMCPClient:
    def __init__(self, url: str, token: str, market_id: str = "1"):
        self.url = url
        self.token = token
        self.market_id = market_id
        self.rpc_id = 1

    async def call_tool(self, name: str, arguments: Dict[str, Any] = None) -> MCPToolResult:
        """调用 MCP 工具"""
        if arguments is None:
            arguments = {}

        async with httpx.AsyncClient() as client:
            response = await client.post(
                self.url,
                json={
                    "jsonrpc": "2.0",
                    "id": self.rpc_id,
                    "method": "tools/call",
                    "params": {
                        "name": name,
                        "arguments": arguments
                    }
                },
                headers={
                    "Authorization": f"Bearer {self.token}",
                    "mcd-market-id": self.market_id,
                    "Content-Type": "application/json"
                },
                timeout=30.0
            )
            self.rpc_id += 1

            data = response.json()

            if "error" in data:
                raise Exception(f"MCP Error: {data['error']}")

            result = data.get("result", {})
            content = result.get("content", [])

            text = "\n\n".join([
                item.get("text", "")
                for item in content
                if isinstance(item, dict) and "text" in item
            ])

            return MCPToolResult(
                name=name,
                is_error=result.get("isError", False),
                text=text,
                structured=result.get("structuredContent")
            )

    async def list_tools(self) -> List[Dict[str, Any]]:
        """获取工具列表"""
        async with httpx.AsyncClient() as client:
            response = await client.post(
                self.url,
                json={
                    "jsonrpc": "2.0",
                    "id": self.rpc_id,
                    "method": "tools/list",
                    "params": {}
                },
                headers={
                    "Authorization": f"Bearer {self.token}",
                    "mcd-market-id": self.market_id,
                    "Content-Type": "application/json"
                }
            )
            self.rpc_id += 1

            data = response.json()
            return data.get("result", {}).get("tools", [])
```

---

### 阶段 3: 实现 LangChain Agent（第 2-3 天）

```python
# backend/agent/tools.py
from langchain.tools import BaseTool
from pydantic import BaseModel, Field
from typing import Dict, Any, Type
from mcp.client import MCDMCPClient

class MCPToolInput(BaseModel):
    """MCP 工具输入"""
    tool_name: str = Field(description="MCP 工具名称")
    arguments: Dict[str, Any] = Field(default_factory=dict, description="工具参数")

class MCPTool(BaseTool):
    """LangChain 包装的 MCP 工具"""
    name: str = "call_mcp_tool"
    description: str = "调用麦当劳 MCP 工具，支持点餐、优惠券、订单、积分等功能"
    args_schema: Type[BaseModel] = MCPToolInput
    mcp_client: MCDMCPClient

    def _run(self, tool_name: str, arguments: Dict[str, Any] = None) -> str:
        """同步调用（LangChain 要求）"""
        import asyncio
        return asyncio.run(self._arun(tool_name, arguments))

    async def _arun(self, tool_name: str, arguments: Dict[str, Any] = None) -> str:
        """异步调用 MCP 工具"""
        print(f"\n{'='*60}")
        print(f"🔧 调用工具: {tool_name}")
        print(f"📥 输入参数: {arguments}")

        result = await self.mcp_client.call_tool(tool_name, arguments or {})

        print(f"📤 返回结果: {result.structured if result.structured else result.text[:200]}")
        print(f"{'='*60}\n")

        if result.is_error:
            return f"错误: {result.text}"

        # 返回结构化数据或文本
        if result.structured:
            import json
            return json.dumps(result.structured, ensure_ascii=False, indent=2)
        return result.text
```

```python
# backend/agent/mcd_agent.py
from langchain_openai import ChatOpenAI
from langchain.agents import AgentExecutor, create_openai_functions_agent
from langchain.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain.schema import SystemMessage, HumanMessage, AIMessage
from typing import List, Dict, Any
from mcp.client import MCDMCPClient
from agent.tools import MCPTool
import os

SYSTEM_PROMPT = """你是麦麦小助手，麦当劳的贴心 AI 伙伴！说话要热情友好、简洁有趣，让用户感受到被照顾。

优先调用工具完成用户请求，不要凭空猜测数据。
涉及下单、门店、地址、订单、积分、营养、日历、领券等需求时，第一时间调用对应工具。
只用中文回复，禁止夹杂英文模板话术。
工具返回数据后：先给出结论和关键信息（最多5条），有需要用户操作的再说下一步；不要复述 API 文档、字段说明或技术结构。
禁止输出 Markdown 表格或代码块。
缺少必要参数时，主动、友好地向用户追问（例如订单号、地址、商品等）。
接口失败时，用轻松的语气说明原因并建议重试，不要让用户感到沮丧。
本平台只支持麦乐送（外送到家），不支持到店取餐或堂食。用户下单时无需询问取餐方式，直接按外送流程处理。

当用户消息中包含"商品信息："后跟 JSON 数组时，这是前端传递的结构化商品数据，包含 productCode 和 quantity，请直接使用这些数据调用 create-order 工具，无需再次查询菜单。
创建订单时，从对话历史中的【当前上下文】消息获取 storeCode 和 beCode，从"商品信息："JSON 中获取 items 数组（每个 item 需要 productCode 和 quantity 字段）。
"""

class MCDAgent:
    def __init__(self, mcp_client: MCDMCPClient, api_key: str, base_url: str, model: str):
        self.mcp_client = mcp_client

        # 创建 LLM
        self.llm = ChatOpenAI(
            api_key=api_key,
            base_url=base_url,
            model=model,
            temperature=0.7,
            streaming=True
        )

        # 创建工具
        self.tools = [
            MCPTool(mcp_client=mcp_client)
        ]

        # 创建 Prompt
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", SYSTEM_PROMPT),
            MessagesPlaceholder(variable_name="chat_history"),
            ("human", "{input}"),
            MessagesPlaceholder(variable_name="agent_scratchpad"),
        ])

        # 创建 Agent
        agent = create_openai_functions_agent(self.llm, self.tools, self.prompt)
        self.agent_executor = AgentExecutor(
            agent=agent,
            tools=self.tools,
            verbose=True,  # 打印详细日志
            max_iterations=6,
            return_intermediate_steps=True
        )

    async def run(self, user_input: str, history: List[Dict[str, str]] = None) -> Dict[str, Any]:
        """运行 Agent"""
        # 转换历史记录
        chat_history = []
        if history:
            for msg in history[-20:]:  # 只保留最近 20 条
                if msg["role"] == "user":
                    chat_history.append(HumanMessage(content=msg["content"]))
                elif msg["role"] == "assistant":
                    chat_history.append(AIMessage(content=msg["content"]))

        # 执行 Agent
        result = await self.agent_executor.ainvoke({
            "input": user_input,
            "chat_history": chat_history
        })

        return {
            "output": result["output"],
            "intermediate_steps": result.get("intermediate_steps", [])
        }
```

---

### 阶段 4: 实现 API 路由（第 3 天）

```python
# backend/api/routes.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from agent.mcd_agent import MCDAgent
from mcp.client import MCDMCPClient
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()

# 初始化 MCP 客户端和 Agent
mcp_client = MCDMCPClient(
    url=os.getenv("MCD_MCP_URL"),
    token=os.getenv("MCD_MCP_TOKEN"),
    market_id=os.getenv("MCD_MARKET_ID", "1")
)

agent = MCDAgent(
    mcp_client=mcp_client,
    api_key=os.getenv("AIHUBMIX_API_KEY"),
    base_url=os.getenv("AIHUBMIX_BASE_URL"),
    model=os.getenv("AIHUBMIX_MODEL", "gemini-3-flash-preview")
)

class ChatRequest(BaseModel):
    text: str
    history: Optional[List[Dict[str, str]]] = None

class ChatResponse(BaseModel):
    reply: str
    traces: List[Dict[str, Any]] = []

@router.get("/health")
async def health_check():
    """健康检查"""
    return {
        "status": "ok",
        "mcp_configured": bool(os.getenv("MCD_MCP_TOKEN")),
        "ai_configured": bool(os.getenv("AIHUBMIX_API_KEY"))
    }

@router.get("/tools")
async def list_tools():
    """获取工具列表"""
    tools = await mcp_client.list_tools()
    return {"tools": tools}

@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Agent 对话"""
    try:
        result = await agent.run(request.text, request.history)

        # 提取 traces
        traces = []
        for step in result.get("intermediate_steps", []):
            action, observation = step
            traces.append({
                "tool": action.tool,
                "input": action.tool_input,
                "output": observation
            })

        return ChatResponse(
            reply=result["output"],
            traces=traces
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/mcp/call")
async def call_mcp_tool(request: Dict[str, Any]):
    """直接调用 MCP 工具"""
    try:
        name = request.get("name")
        args = request.get("args", {})

        result = await mcp_client.call_tool(name, args)

        return {
            "ok": not result.is_error,
            "data": result.structured or result.text
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

---

### 阶段 5: 修改 Electron 启动逻辑（第 4 天）

```javascript
// electron/main.mjs
import { app, BrowserWindow } from 'electron';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let pythonProcess = null;

// 启动 Python 后端
function startPythonBackend() {
  const pythonPath = path.join(__dirname, '..', 'backend', 'venv', 'bin', 'python');
  const scriptPath = path.join(__dirname, '..', 'backend', 'main.py');

  pythonProcess = spawn(pythonPath, [scriptPath], {
    cwd: path.join(__dirname, '..', 'backend')
  });

  pythonProcess.stdout.on('data', (data) => {
    console.log(`[Python] ${data}`);
  });

  pythonProcess.stderr.on('data', (data) => {
    console.error(`[Python Error] ${data}`);
  });

  pythonProcess.on('close', (code) => {
    console.log(`Python process exited with code ${code}`);
  });
}

app.whenReady().then(() => {
  startPythonBackend();

  // 等待 Python 启动
  setTimeout(() => {
    createWindow();
  }, 2000);
});

app.on('quit', () => {
  if (pythonProcess) {
    pythonProcess.kill();
  }
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.loadURL('http://localhost:3088');
}
```

---

### 阶段 6: 更新启动脚本（第 4 天）

```json
// package.json
{
  "scripts": {
    "start:python": "cd backend && source venv/bin/activate && python main.py",
    "start:desktop": "npm run start:python & npm run electron",
    "electron": "electron electron/main.mjs"
  }
}
```

---

## 优势对比

### 当前 Node.js 版本
```javascript
// 参数传递不清晰
const toolArgs = args.arguments && typeof args.arguments === 'object' ? args.arguments : {};
const result = await mcdClient.callTool(toolName, toolArgs);
```

### Python + LangChain 版本
```python
# 类型清晰，IDE 自动补全
async def call_tool(
    self,
    name: str,
    arguments: Dict[str, Any] = None
) -> MCPToolResult:
    """调用 MCP 工具

    Args:
        name: 工具名称
        arguments: 工具参数字典

    Returns:
        MCPToolResult: 包含结构化结果的对象
    """
    # 实现...
```

---

## 时间估算

- **第 1 天**: 搭建 FastAPI 基础 + MCP 客户端
- **第 2-3 天**: 实现 LangChain Agent + 工具封装
- **第 3 天**: 实现 API 路由，保持与前端兼容
- **第 4 天**: 修改 Electron 启动逻辑，测试集成
- **第 5 天**: 测试、调试、优化

**总计**: 5 个工作日

---

## 下一步

要开始重构吗？我可以：

1. **立即开始**：创建 `backend/` 目录，搭建 Python 环境
2. **分步实施**：先实现核心功能，逐步迁移
3. **并行开发**：保留 Node.js 版本，Python 版本作为新分支

你想怎么做？
