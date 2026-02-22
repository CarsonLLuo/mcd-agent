let rpcId = 1;

export class McdMcpClient {
  constructor(opts) {
    this.url = opts.url;
    this.token = opts.token;
    this.marketId = String(opts.marketId || '1');
  }

  ensureReady() {
    if (!this.token) {
      throw new Error('缺少 MCD_MCP_TOKEN，请在 .env 中配置。');
    }
  }

  async rpc(method, params = {}) {
    this.ensureReady();

    const response = await fetch(this.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'mcd-market-id': this.marketId,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: rpcId++,
        method,
        params
      })
    });

    const raw = await response.text();
    let json;
    try {
      json = JSON.parse(raw);
    } catch {
      throw new Error(`MCP 返回了非 JSON 内容: ${raw.slice(0, 200)}`);
    }

    if (!response.ok) {
      throw new Error(`MCP HTTP ${response.status}: ${json.msg || json.message || raw.slice(0, 200)}`);
    }

    if (json.error) {
      throw new Error(`MCP Error ${json.error.code || ''}: ${json.error.message || 'unknown error'}`);
    }

    return json.result;
  }

  async listTools() {
    const result = await this.rpc('tools/list', {});
    return result.tools || [];
  }

  async callTool(name, args = {}) {
    const result = await this.rpc('tools/call', {
      name,
      arguments: args
    });

    const content = Array.isArray(result.content) ? result.content : [];
    const text = content
      .map((item) => (typeof item?.text === 'string' ? item.text : ''))
      .filter(Boolean)
      .join('\n\n')
      .trim();

    return {
      name,
      isError: Boolean(result.isError),
      text,
      structured: result.structuredContent ?? null,
      raw: result
    };
  }
}
