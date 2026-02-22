import { createServer } from 'node:http';
import { parseBody, sendJson } from '../http/http-utils.mjs';
import { serveStaticFile } from '../http/static-files.mjs';
import { MCP_TOOL_NAMES } from '../mcd/tool-catalog.mjs';

const directCallAllowList = new Set(MCP_TOOL_NAMES);

export function createAppServer({ config, publicDir, mcdClient, agentService }) {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);

      if (req.method === 'GET' && url.pathname === '/api/health') {
        return sendJson(res, 200, {
          ok: true,
          ready: Boolean(config.aiApiKey && config.mcdToken),
          config: {
            port: config.port,
            mcdMcpUrl: config.mcdMcpUrl,
            mcdMarketId: config.mcdMarketId,
            aiBaseUrl: config.aiBaseUrl,
            aiModel: config.aiModel,
            hasMcdToken: Boolean(config.mcdToken),
            hasAiToken: Boolean(config.aiApiKey)
          }
        });
      }

      if (req.method === 'GET' && url.pathname === '/api/tools') {
        const tools = await mcdClient.listTools();
        return sendJson(res, 200, {
          ok: true,
          count: tools.length,
          tools: tools.map((tool) => ({
            name: tool.name,
            description: tool.description || ''
          }))
        });
      }

      if (req.method === 'POST' && url.pathname === '/api/mcp/call') {
        const body = await parseBody(req);
        const name = typeof body.name === 'string' ? body.name.trim() : '';
        const args = body.arguments && typeof body.arguments === 'object' ? body.arguments : {};

        if (!directCallAllowList.has(name)) {
          return sendJson(res, 400, {
            ok: false,
            error: `不允许直接调用该工具: ${name}`
          });
        }

        const result = await mcdClient.callTool(name, args);
        return sendJson(res, 200, {
          ok: !result.isError,
          tool: name,
          text: result.text,
          structured: result.structured
        });
      }

      if (req.method === 'POST' && url.pathname === '/api/chat') {
        const body = await parseBody(req);
        const message = typeof body.message === 'string' ? body.message.trim() : '';

        if (!message) {
          return sendJson(res, 400, {
            ok: false,
            error: 'message 不能为空'
          });
        }

        const history = Array.isArray(body.history) ? body.history : [];
        const agentResult = await agentService.runAgent(message, history);

        return sendJson(res, 200, {
          ok: true,
          reply: agentResult.reply,
          traces: agentResult.traces
        });
      }

      if (req.method === 'POST' && url.pathname === '/api/chat/stream') {
        const body = await parseBody(req);
        const message = typeof body.message === 'string' ? body.message.trim() : '';

        if (!message) {
          return sendJson(res, 400, {
            ok: false,
            error: 'message 不能为空'
          });
        }

        const history = Array.isArray(body.history) ? body.history : [];
        const stream = createSseWriter(res);
        let closed = false;
        req.on('close', () => {
          closed = true;
        });

        stream.send('start', { ok: true });

        try {
          const agentResult = await agentService.runAgent(message, history, {
            onToolStart: async (payload) => {
              if (closed) return;
              stream.send('tool_start', payload);
            },
            onToolEnd: async (payload) => {
              if (closed) return;
              stream.send('tool_end', payload);
            }
          });

          if (!closed) {
            const reply = String(agentResult.reply || '');
            for (const chunk of splitTextForStream(reply)) {
              stream.send('text_delta', { delta: chunk });
              await delay(16);
            }
            stream.send('done', {
              reply,
              traces: agentResult.traces
            });
          }
        } catch (error) {
          if (!closed) {
            stream.send('error', {
              message: error.message || '流式响应失败'
            });
          }
        } finally {
          if (!closed) {
            stream.close();
          }
        }
        return;
      }

      if (req.method === 'GET') {
        const served = await serveStaticFile({
          pathname: url.pathname,
          publicDir,
          res
        });

        if (served) {
          return;
        }
      }

      sendJson(res, 404, { ok: false, error: 'Not Found' });
    } catch (error) {
      sendJson(res, 500, {
        ok: false,
        error: error.message || '服务器内部错误'
      });
    }
  });
}

function createSseWriter(res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  });

  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  return {
    send(event, payload) {
      res.write(`event: ${event}\n`);
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    },
    close() {
      res.end();
    }
  };
}

function splitTextForStream(text) {
  if (!text) {
    return [];
  }

  const chunks = [];
  let buffer = '';

  for (const char of text) {
    buffer += char;
    if (/[。！？；\n]/.test(char) || buffer.length >= 20) {
      chunks.push(buffer);
      buffer = '';
    }
  }

  if (buffer) {
    chunks.push(buffer);
  }

  return chunks;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
