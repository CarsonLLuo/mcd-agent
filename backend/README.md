# MCDAgent - Python + LangChain 版本

## 快速开始

### 1. 安装 Python 依赖

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. 配置环境变量

确保根目录的 `.env` 文件已配置：

```env
MCD_MCP_URL=https://mcp.mcd.cn/mcp-servers/mcd-mcp
MCD_MCP_TOKEN=your_token_here
MCD_MARKET_ID=1
AIHUBMIX_BASE_URL=https://aihubmix.com/v1
AIHUBMIX_API_KEY=your_api_key_here
AIHUBMIX_MODEL=gemini-3-flash-preview
PORT=3088
```

### 3. 启动后端

**方式 1: 使用启动脚本（推荐）**
```bash
./start-python.sh
```

**方式 2: 手动启动**
```bash
cd backend
source venv/bin/activate
python main.py
```

### 4. 启动前端

前端无需修改，保持原样：

```bash
cd mcagent-ui
npm run dev
```

或使用构建版本：
```bash
cd mcagent-ui
npm run build
```

### 5. 桌面应用（可选）

如需 Electron 桌面应用，需要修改 `electron/main.mjs` 启动 Python 子进程。

---

## 项目结构

```
MCDAgent/
├── backend/                    # Python 后端（新增）
│   ├── main.py                # FastAPI 入口
│   ├── agent/
│   │   ├── __init__.py
│   │   ├── mcd_agent.py       # LangChain Agent
│   │   └── tools.py           # MCP 工具封装
│   ├── mcp/
│   │   ├── __init__.py
│   │   └── client.py          # MCP 客户端
│   └── requirements.txt
├── mcagent-ui/                # React 前端（保持不变）
├── src/                       # Node.js 后端（旧版，可删除）
├── start-python.sh            # Python 后端启动脚本
└── .env
```

---

## API 接口

所有接口保持与 Node.js 版本兼容：

### GET /api/health
健康检查

### GET /api/tools
获取 MCP 工具列表

### POST /api/mcp/call
直接调用 MCP 工具

### POST /api/chat
Agent 对话接口

---

## 优势对比

### Python + LangChain 版本
✅ 类型提示清晰，参数传递一目了然
✅ LangChain 生态完善，调试工具丰富
✅ 详细的日志输出，每一步都可追踪
✅ 标准化的 Agent 框架
✅ 支持 LangSmith 可观测性（可选）

### Node.js 版本
✅ 轻量级，启动快
✅ 与前端技术栈统一
✅ Electron 集成简单

---

## 调试技巧

### 1. 查看详细日志

Python 版本会在控制台输出详细的工具调用日志：

```
================================================================================
🔧 LangChain 调用工具: create-order
📥 输入参数:
{
  "storeCode": "12345",
  "beCode": "67890",
  "items": [
    {
      "productCode": "920215",
      "quantity": 1
    }
  ]
}
────────────────────────────────────────────────────────────────
🔧 MCP 调用: create-order
📥 参数: {'storeCode': '12345', 'beCode': '67890', 'items': [...]}
📤 结果: 成功
📊 结构化数据: {'orderId': '...', 'payH5Url': '...'}
────────────────────────────────────────────────────────────────
📤 返回结构化数据:
{
  "orderId": "1030938730000733964700499858",
  "payH5Url": "https://m.mcd.cn/mcp/scanToPay?orderId=..."
}
================================================================================
```

### 2. 使用 LangSmith（可选）

添加环境变量启用 LangSmith 追踪：

```env
LANGCHAIN_TRACING_V2=true
LANGCHAIN_API_KEY=your_langsmith_key
LANGCHAIN_PROJECT=mcd-agent
```

### 3. Python 调试器

使用 VSCode 或 PyCharm 的调试器，在关键位置打断点：
- `backend/agent/tools.py:_arun()` - 工具调用
- `backend/mcp/client.py:call_tool()` - MCP 请求
- `backend/main.py:chat()` - API 入口

---

## 迁移步骤

### 阶段 1: 测试 Python 后端（当前）
1. 启动 Python 后端
2. 测试所有功能是否正常
3. 对比日志输出，确认参数传递正确

### 阶段 2: 前端适配（如需要）
前端 API 调用无需修改，接口完全兼容

### 阶段 3: Electron 适配（如需要）
修改 `electron/main.mjs` 启动 Python 子进程

### 阶段 4: 清理旧代码
确认 Python 版本稳定后，可删除 `src/` 目录

---

## 常见问题

### Q: 如何切换回 Node.js 版本？
A: 停止 Python 后端，运行 `npm run start:desktop` 即可

### Q: 两个版本可以共存吗？
A: 可以，但需要使用不同的端口

### Q: Python 版本性能如何？
A: FastAPI 性能优秀，与 Node.js 相当，LangChain 会增加少量开销

### Q: 如何添加新的 MCP 工具？
A: 无需修改代码，MCP 工具通过统一的 `call_mcp_tool` 调用

---

## 下一步

1. ✅ 测试 Python 后端基本功能
2. ⬜ 完善 Widget 解析（从 intermediate_steps 提取）
3. ⬜ 添加 LangSmith 集成
4. ⬜ 优化错误处理
5. ⬜ 添加单元测试
