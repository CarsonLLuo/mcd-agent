export interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  ok: boolean;
  reply: string;
  traces?: Array<{
    tool: string;
    ok: boolean;
    preview: string;
  }>;
}

export interface McpCallResponse {
  ok: boolean;
  tool: string;
  text: string;
  structured?: {
    data?: any;
    [key: string]: any;
  } | null;
}

export async function postChat(message: string, history: ChatHistoryItem[]): Promise<ChatResponse> {
  return request('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ message, history })
  });
}

export interface ChatStreamHandlers {
  onStart?: (payload: any) => void;
  onToolStart?: (payload: any) => void;
  onToolEnd?: (payload: any) => void;
  onTextDelta?: (payload: { delta?: string }) => void;
  onDone?: (payload: any) => void;
  onError?: (payload: { message?: string }) => void;
}

export async function postChatStream(
  message: string,
  history: ChatHistoryItem[],
  handlers: ChatStreamHandlers
) {
  const response = await fetch('/api/chat/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ message, history })
  });

  if (!response.ok || !response.body) {
    const text = await response.text();
    throw new Error(text || '流式请求失败');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    let splitIndex = buffer.indexOf('\n\n');

    while (splitIndex !== -1) {
      const frame = buffer.slice(0, splitIndex);
      buffer = buffer.slice(splitIndex + 2);
      handleSseFrame(frame, handlers);
      splitIndex = buffer.indexOf('\n\n');
    }
  }
}

export async function callMcpTool(name: string, args: Record<string, any> = {}): Promise<McpCallResponse> {
  return request('/api/mcp/call', {
    method: 'POST',
    body: JSON.stringify({ name, arguments: args })
  });
}

async function request(path: string, init: RequestInit) {
  const response = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {})
    }
  });

  const data = await response.json();
  if (!response.ok || data.ok === false) {
    throw new Error(data.error || '请求失败');
  }

  return data;
}

function handleSseFrame(frame: string, handlers: ChatStreamHandlers) {
  if (!frame.trim()) {
    return;
  }

  const lines = frame.split('\n');
  let event = 'message';
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith('event:')) {
      event = line.slice(6).trim();
      continue;
    }
    if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trim());
    }
  }

  let payload: any = {};
  const rawData = dataLines.join('\n');
  if (rawData) {
    try {
      payload = JSON.parse(rawData);
    } catch {
      payload = { message: rawData };
    }
  }

  switch (event) {
    case 'start':
      handlers.onStart?.(payload);
      break;
    case 'tool_start':
      handlers.onToolStart?.(payload);
      break;
    case 'tool_end':
      handlers.onToolEnd?.(payload);
      break;
    case 'text_delta':
      handlers.onTextDelta?.(payload);
      break;
    case 'done':
      handlers.onDone?.(payload);
      break;
    case 'error':
      handlers.onError?.(payload);
      break;
    default:
      break;
  }
}
