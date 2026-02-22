# MCDAgent - Python + LangChain 版本快速参考

## 🚀 快速启动

```bash
# 启动 Python 后端
cd /Users/carson/Desktop/code/MCDAgent
./start-python.sh

# 或手动启动
cd backend
source venv/bin/activate
python main.py
```

服务地址：http://localhost:3088

## 📊 日志示例

当你发送请求时，控制台会显示：

```
================================================================================
💬 用户消息: 查询我的积分
📚 历史记录: 0 条
================================================================================

> Entering new AgentExecutor chain...

================================================================================
🔧 LangChain 调用工具: query-my-account
📥 输入参数:
{}
────────────────────────────────────────────────────────────────
🔧 MCP 调用: query-my-account
📥 参数: {}
📤 结果: 成功
📊 结构化数据: {'points': 880, 'memberLevel': '金卡会员'}
────────────────────────────────────────────────────────────────
📤 返回结构化数据:
{
  "points": 880,
  "memberLevel": "金卡会员",
  "nickname": "麦麦铁粉"
}
================================================================================

> Finished chain.

================================================================================
🤖 Agent 回复: 嘿，亲爱的麦麦铁粉！我已经帮你查到啦...
================================================================================
```

## 🎯 核心优势

✅ **参数传递清晰可见** - 每一步都有详细日志
✅ **类型安全** - Python 类型提示 + Pydantic 验证
✅ **标准化框架** - LangChain ReAct Agent
✅ **易于调试** - 完整的执行链路追踪

## 📁 项目结构

```
backend/
├── main.py                 # FastAPI 入口
├── requirements.txt        # Python 依赖
├── mcp/
│   ├── __init__.py
│   └── client.py          # MCP 客户端（带详细日志）
└── agent/
    ├── __init__.py
    ├── tools.py           # LangChain 工具封装
    └── mcd_agent.py       # LangChain Agent 实现
```

## 🔧 API 接口

所有接口与 Node.js 版本完全兼容：

- `GET /api/health` - 健康检查
- `GET /api/tools` - 获取 MCP 工具列表
- `POST /api/mcp/call` - 直接调用 MCP 工具
- `POST /api/chat` - Agent 对话接口

## 🐛 调试技巧

### 1. 查看完整日志
所有日志都会输出到控制台，包括：
- 用户消息
- Agent 思考过程
- 工具调用（输入/输出）
- 最终回复

### 2. 使用 FastAPI 文档
访问 http://localhost:3088/docs 查看交互式 API 文档

### 3. Python 调试器
在关键位置打断点：
- `backend/agent/tools.py:_arun()` - 工具调用
- `backend/mcp/client.py:call_tool()` - MCP 请求
- `backend/main.py:chat()` - API 入口

## 📝 已知问题

1. **解析错误**：偶尔会出现 `Invalid or incomplete response`，但不影响功能
   - 原因：LLM 在一次输出中同时包含 Action 和 Final Answer
   - 解决：优化 prompt 模板（可选）

2. **SSL 警告**：`NotOpenSSLWarning`
   - 不影响功能，可忽略

## 🔄 与 Node.js 版本对比

| 特性 | Node.js | Python |
|------|---------|--------|
| 参数可见性 | ❌ | ✅ |
| 类型安全 | ⚠️ | ✅ |
| 调试体验 | ⚠️ | ✅ |
| 框架支持 | ❌ | ✅ |
| 启动速度 | ✅ | ⚠️ |
| 生态系统 | ⚠️ | ✅ |

## 🎓 学习资源

- [LangChain 文档](https://python.langchain.com/)
- [FastAPI 文档](https://fastapi.tiangolo.com/)
- [Pydantic 文档](https://docs.pydantic.dev/)

## ✅ 测试验证

已验证功能：
- ✅ 健康检查
- ✅ MCP 工具列表
- ✅ Agent 对话（查询积分）
- ✅ 详细日志输出
- ⬜ 创建订单（待测试）
- ⬜ 查询订单（待测试）
- ⬜ 领取优惠券（待测试）

## 🚧 待完成

1. Widget 解析（从 `intermediate_steps` 提取）
2. 优化 Prompt 减少解析错误
3. 添加单元测试
4. Electron 集成（启动 Python 子进程）

---

**重构完成！现在你可以清楚地看到每一步的参数传递了！** 🎉
