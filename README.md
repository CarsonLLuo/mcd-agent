# 麦当劳 MCP Mac Agent

一个可在 macOS 即开即用的本地桌面 Agent 应用，围绕麦当劳 MCP 服务实现：

- 与 Agent 对话查询优惠信息
- 查询当前可领取优惠券
- 查询用户卡包现有优惠券
- 一键领取可领优惠券
- 查看当月营销活动日历
- 支持点餐、地址、订单、积分商城、营养等 MCP 全工具能力

## 1. 启动方式（推荐，桌面应用）

直接双击：

- `/Users/carson/Desktop/code/MCDAgent/start.command`

首次运行行为：

- 如果没有 `.env`，会自动生成并提示填写
- 如果没安装依赖，会自动安装根项目与 `mcagent-ui` 的依赖
- 启动后会直接打开桌面窗口，不再自动打开浏览器

## 2. 命令行启动

```bash
cd /Users/carson/Desktop/code/MCDAgent
npm run start:desktop
```

如需仅启动网页服务（调试用）：

```bash
npm run start:web
```

## 3. 环境变量

参考 `/Users/carson/Desktop/code/MCDAgent/.env.example`：

- `MCD_MCP_URL`: 默认 `https://mcp.mcd.cn/mcp-servers/mcd-mcp`
- `MCD_MCP_TOKEN`: 麦当劳 MCP token
- `MCD_MARKET_ID`: 默认 `1`
- `AIHUBMIX_BASE_URL`: 默认 `https://aihubmix.com/v1`
- `AIHUBMIX_API_KEY`: AIHubMix API key
- `AIHUBMIX_MODEL`: 默认 `gemini-3-flash-preview`
- `PORT`: 默认 `3088`

## 4. API（本地）

- `GET /api/health`: 查看配置是否就绪
- `GET /api/tools`: 获取 MCP 工具列表
- `POST /api/mcp/call`: 直接调用核心工具（白名单）
- `POST /api/chat`: Agent 对话入口

## 5. 说明

- 当前对话 Agent 使用通用函数 `call_mcp_tool`，已覆盖 MCP 工具列表中的全部能力。
- 一键领券会产生真实领取行为，请按需使用。
- 桌面应用入口文件：`/Users/carson/Desktop/code/MCDAgent/electron/main.mjs`
- UI 优先加载 `mcagent-ui/dist`，未构建时回退到 `public/`。

## 6. 代码结构（已模块化）

- 后端入口：`/Users/carson/Desktop/code/MCDAgent/server.mjs`
- 配置加载：`/Users/carson/Desktop/code/MCDAgent/src/config/`
- MCP 客户端：`/Users/carson/Desktop/code/MCDAgent/src/mcd/`
- Agent 逻辑：`/Users/carson/Desktop/code/MCDAgent/src/agent/`
- HTTP 与静态资源：`/Users/carson/Desktop/code/MCDAgent/src/http/`
- 路由组合：`/Users/carson/Desktop/code/MCDAgent/src/server/`
- TS React UI：`/Users/carson/Desktop/code/MCDAgent/mcagent-ui/`
- 前端 API 映射：`/Users/carson/Desktop/code/MCDAgent/mcagent-ui/src/api/` 与 `/Users/carson/Desktop/code/MCDAgent/mcagent-ui/src/lib/`
