import { systemPrompt, toolDefinitions } from './definitions.mjs';

export function createAgentService({ config, mcdClient }) {
  async function runAgent(userText, history, callbacks = {}) {
    if (!config.aiApiKey) {
      throw new Error('缺少 AIHUBMIX_API_KEY，请在 .env 中配置。');
    }
    const onToolStart =
      typeof callbacks.onToolStart === 'function' ? callbacks.onToolStart : async () => {};
    const onToolEnd =
      typeof callbacks.onToolEnd === 'function' ? callbacks.onToolEnd : async () => {};

    const sanitizedHistory = sanitizeHistory(history);
    const messages = [
      { role: 'system', content: systemPrompt },
      ...sanitizedHistory,
      { role: 'user', content: userText }
    ];

    const traces = [];

    for (let step = 0; step < 6; step += 1) {
      const completion = await callAi(config, messages);
      const choice = completion.choices?.[0];
      const message = choice?.message || {};
      const assistantText = normalizeContent(message.content);
      const toolCalls = Array.isArray(message.tool_calls) ? message.tool_calls : [];

      if (toolCalls.length > 0) {
        messages.push({
          role: 'assistant',
          content: assistantText,
          tool_calls: toolCalls
        });

        for (const toolCall of toolCalls) {
          const functionName = toolCall.function?.name || '';
          const callId = toolCall.id;
          const toolEventId =
            typeof callId === 'string' && callId ? callId : `tool-${step}-${Date.now()}`;
          let args = {};

          try {
            args = JSON.parse(toolCall.function?.arguments || '{}');
          } catch {
            args = {};
          }

          let payload;

          if (functionName !== 'call_mcp_tool') {
            payload = {
              ok: false,
              error: `未知工具: ${functionName}`
            };
            await onToolEnd({
              id: toolEventId,
              tool: functionName,
              ok: false,
              preview: payload.error
            });
          } else {
            try {
              const toolName =
                typeof args.toolName === 'string' ? args.toolName.trim() : '';
              const toolArgs =
                args.arguments && typeof args.arguments === 'object' ? args.arguments : {};

              if (!toolName) {
                throw new Error('缺少 toolName，无法调用 MCP 工具。');
              }
              await onToolStart({
                id: toolEventId,
                tool: toolName
              });

              const result = await mcdClient.callTool(toolName, toolArgs);
              const hasStructured = result.structured != null;
              const trace = {
                tool: result.name,
                ok: !result.isError,
                preview: makeTracePreview(result.name, result)
              };
              payload = {
                ok: !result.isError,
                tool: functionName,
                mcpTool: result.name,
                structured: trimResult(prepareStructuredForModel(result.name, result.structured))
              };
              if (!hasStructured && result.text) {
                payload.text = result.text.slice(0, 4000);
              }
              traces.push(trace);
              await onToolEnd({
                id: toolEventId,
                ...trace
              });
            } catch (error) {
              const preview = error.message;
              payload = {
                ok: false,
                tool: functionName,
                error: preview
              };
              const trace = {
                tool: functionName,
                ok: false,
                preview
              };
              traces.push(trace);
              await onToolEnd({
                id: toolEventId,
                ...trace
              });
            }
          }

          messages.push({
            role: 'tool',
            tool_call_id: callId,
            content: JSON.stringify(payload)
          });
        }

        continue;
      }

      if (assistantText) {
        return {
          reply: assistantText,
          traces
        };
      }

      messages.push({ role: 'assistant', content: assistantText || '已完成。' });
    }

    return {
      reply: '我已完成工具查询，但未生成文本结果。请重试一次。',
      traces
    };
  }

  return { runAgent };
}

async function callAi(config, messages) {
  const response = await fetch(`${config.aiBaseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.aiApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: config.aiModel,
      messages,
      tools: toolDefinitions,
      tool_choice: 'auto',
      temperature: 0.2
    })
  });

  const raw = await response.text();
  let json;

  try {
    json = JSON.parse(raw);
  } catch {
    throw new Error(`AIHubMix 返回了非 JSON 内容: ${raw.slice(0, 200)}`);
  }

  if (!response.ok) {
    throw new Error(`AIHubMix HTTP ${response.status}: ${raw.slice(0, 300)}`);
  }

  if (json.error) {
    throw new Error(`AIHubMix Error: ${json.error.message || JSON.stringify(json.error)}`);
  }

  return json;
}

function normalizeContent(content) {
  if (typeof content === 'string') {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') {
          return part;
        }
        if (typeof part?.text === 'string') {
          return part.text;
        }
        return '';
      })
      .join('\n')
      .trim();
  }

  return '';
}

function trimResult(value) {
  if (value == null) {
    return null;
  }

  const raw = JSON.stringify(value);
  if (raw.length <= 12000) {
    return value;
  }

  return {
    truncated: true,
    preview: raw.slice(0, 12000)
  };
}

function makeTracePreview(name, result) {
  const data = result.structured?.data;

  if (name === 'available-coupons' && Array.isArray(data)) {
    return `可领券数量: ${data.length}`;
  }

  if (name === 'query-my-coupons' && data && typeof data.totalCount !== 'undefined') {
    return `卡包券数量: ${data.totalCount}`;
  }

  if (name === 'auto-bind-coupons' && data) {
    const success = data.successCount ?? 0;
    const failed = data.failedCount ?? 0;
    return `领券结果: 成功 ${success}，失败 ${failed}`;
  }

  if (name === 'campaign-calendar' && data && Array.isArray(data.dailyList)) {
    return `活动日期数量: ${data.dailyList.length}`;
  }

  if (name === 'query-meals' && data) {
    const categories = Array.isArray(data.categories) ? data.categories.length : 0;
    return `菜单分类 ${categories} 个`;
  }

  if (name === 'delivery-query-addresses' && data) {
    const count = Array.isArray(data.addresses) ? data.addresses.length : 0;
    return `获取地址 ${count} 个`;
  }

  if (name === 'create-order' && data) {
    return `订单创建成功，订单号: ${data.orderId || '-'}`;
  }

  if (name === 'query-order' && data) {
    return `订单状态: ${data.orderStatus || '-'}`;
  }

  if (name === 'list-nutrition-foods') {
    return '营养数据获取成功';
  }

  if (name === 'now-time-info' && data) {
    return `当前时间: ${data.formatted || data.date || '-'}`;
  }

  // 兜底：只返回简短的成功提示，避免暴露原始 API 文档文本
  return result.isError ? '调用失败' : '调用成功';
}

function sanitizeHistory(history) {
  if (!Array.isArray(history)) {
    return [];
  }

  const output = [];

  for (const item of history) {
    if (!item || (item.role !== 'user' && item.role !== 'assistant')) {
      continue;
    }
    if (typeof item.content !== 'string') {
      continue;
    }

    const content = item.content.trim();
    if (!content) {
      continue;
    }

    output.push({ role: item.role, content: content.slice(0, 4000) });
  }

  return output.slice(-20);
}

function prepareStructuredForModel(toolName, structured) {
  if (!structured || typeof structured !== 'object') {
    return structured;
  }

  if (toolName === 'campaign-calendar') {
    return simplifyCampaignCalendar(structured);
  }

  return structured;
}

function simplifyCampaignCalendar(structured) {
  const dailyList = Array.isArray(structured?.data?.dailyList) ? structured.data.dailyList : [];

  const simplified = dailyList.map((day) => {
    const rawEvents = Array.isArray(day?.events) ? day.events : [];
    const events = rawEvents.slice(0, 8).map((event) => ({
      eventType: event?.eventType,
      title: pickCalendarTitle(event),
      subTitle: pickCalendarSubtitle(event),
      price: normalizeCalendarPrice(event?.price)
    }));

    return {
      date: day?.date || '',
      dateText: day?.dateText || '',
      today: Boolean(day?.today),
      eventCount: rawEvents.length,
      events
    };
  });

  return {
    ...structured,
    data: {
      currentTime: structured?.data?.currentTime || '',
      dailyList: simplified
    }
  };
}

function pickCalendarTitle(event) {
  const candidates = [
    event?.activityTitle,
    event?.activitySubTitle,
    event?.articleDto?.title
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  return `活动类型 ${event?.eventType ?? '-'}`;
}

function pickCalendarSubtitle(event) {
  const candidates = [
    event?.activitySubTitle,
    event?.articleDto?.content
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      const text = candidate.replace(/\s+/g, ' ').trim();
      return text.length > 60 ? `${text.slice(0, 60)}...` : text;
    }
  }

  return '';
}

function normalizeCalendarPrice(value) {
  const text = String(value ?? '').trim();
  if (!text || text === '0') {
    return '';
  }
  return text;
}
