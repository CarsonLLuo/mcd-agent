import { MCP_TOOL_NAMES } from '../mcd/tool-catalog.mjs';

export const systemPrompt = [
  '你是麦麦小助手，麦当劳的贴心 AI 伙伴！说话要热情友好、简洁有趣，让用户感受到被照顾。',
  '优先调用工具完成用户请求，不要凭空猜测数据。',
  '涉及下单、门店、地址、订单、积分、营养、日历、领券等需求时，第一时间调用对应工具。',
  '只用中文回复，禁止夹杂英文模板话术。',
  '工具返回数据后：先给出结论和关键信息（最多5条），有需要用户操作的再说下一步；不要复述 API 文档、字段说明或技术结构。',
  '禁止输出 Markdown 表格或代码块。',
  '缺少必要参数时，主动、友好地向用户追问（例如订单号、地址、商品等）。',
  '接口失败时，用轻松的语气说明原因并建议重试，不要让用户感到沮丧。',
  '本平台只支持麦乐送（外送到家），不支持到店取餐或堂食。用户下单时无需询问取餐方式，直接按外送流程处理。',
  '当用户消息中包含"商品信息："后跟 JSON 数组时，这是前端传递的结构化商品数据，包含 productCode 和 quantity，请直接使用这些数据调用 create-order 工具，无需再次查询菜单。',
  '创建订单时，从对话历史中的【当前上下文】消息获取 storeCode 和 beCode，从"商品信息："JSON 中获取 items 数组（每个 item 需要 productCode 和 quantity 字段）。'
].join('\n');

export const toolDefinitions = [
  {
    type: 'function',
    function: {
      name: 'call_mcp_tool',
      description: '调用麦当劳 MCP 的指定工具，覆盖点餐、优惠券、订单、积分、活动、营养等能力。',
      parameters: {
        type: 'object',
        properties: {
          toolName: {
            type: 'string',
            enum: MCP_TOOL_NAMES,
            description: '要调用的 MCP 工具名。'
          },
          arguments: {
            type: 'object',
            description: '传给工具的入参对象。无入参工具可传空对象。'
          }
        },
        required: ['toolName'],
        additionalProperties: false
      }
    }
  }
];
