# 开发进度记录

## 项目概览

麦当劳 MCP Mac Agent —— 基于麦当劳 MCP 服务的本地桌面 AI 助手，支持对话式点餐、领券、积分、订单、营养查询等全链路功能。

---

## 已完成功能

### 核心 Agent
- [x] 基于 SSE 流式响应的 AI 对话接口（`/api/chat/stream`）
- [x] 工具调用循环（最多 6 轮），支持多工具串行调用
- [x] System Prompt 调优：热情友好语气、仅支持麦乐送外送、禁止复述 API 文档

### 前端 UI（React + TypeScript + Tailwind）
- [x] **ChatInterface** 拆分重构：从 619 行单文件拆分为 8 个职责单一的文件
  - `ChatHeader` / `MessageBubble` / `TypingIndicator` / `QuickActions` / `ChatInput`
  - `useChat`（消息状态管理）/ `useQuickActions`（快捷操作逻辑）/ `chatUtils`（工具函数）
- [x] 快捷操作栏：可领券 / 一键领券 / 我的优惠券 / 配送地址 / 门店菜单 / 我的积分 / 营养信息 / 活动日历
- [x] 流式消息渲染（实时打字效果）
- [x] 工具调用状态 Widget（运行中 / 成功 / 失败）

### Widget 组件
- [x] **CouponWidget**：优惠券列表，支持已领取 / 已使用 / 立即领取三种状态
- [x] **AddressWidget**：配送地址列表，选中高亮 + 红色对勾，去掉 hover 才显示的"选择"标签
- [x] **MenuWidget**：门店菜单，支持购物车（加减数量、金额汇总、"去下单"一键发单）
- [x] **OrderWidget** / **PointsWidget** / **CalendarWidget** / **ToolCallWidget** / **NutritionWidget**

### Bug 修复
- [x] `mapMyCoupons` 返回的券 status 统一为 `claimed`，修复"我的优惠券"中错误出现"立即领取"按钮
- [x] `makeTracePreview` 补全所有工具的 preview 生成，防止原始 API 文档文本泄漏到 ToolCallWidget
- [x] System Prompt 新增"只支持麦乐送"约束，修复 agent 无意义询问取餐方式的问题

### 上下文增强
- [x] `toChatHistory` 在发送消息时自动注入当前选中地址（门店 storeCode / beCode），解决 agent 重复追问地址的问题

---

## 待开发 / 待优化

- [ ] 订单创建后展示 OrderWidget（含支付链接跳转）
- [ ] AddressWidget "新增地址" 按钮接入 `delivery-create-address` 工具
- [ ] 对话历史持久化（localStorage）
- [ ] 移动端适配优化
- [ ] 错误边界（Error Boundary）处理
