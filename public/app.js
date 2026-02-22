import { apiGet, apiPost } from './modules/api.js';
import { renderActionText, renderStructuredResult } from './modules/results.js';
import { createChatUi } from './modules/chat-ui.js';

const chatLog = document.getElementById('chat-log');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');
const resultBox = document.getElementById('coupon-result');
const statusChip = document.getElementById('status-chip');

const history = [];
const ui = createChatUi({ chatLog, sendBtn });

init().catch((error) => {
  ui.appendMessage('assistant', `初始化失败：${error.message}`);
});

async function init() {
  ui.appendMessage('assistant', '你好，我是你的麦当劳优惠券助手。你可以直接问：\n- 我有哪些券\n- 现在还能领什么\n- 帮我一键领券');
  await refreshHealth();
  bindQuickActions();
  bindChatForm();
}

async function refreshHealth() {
  const data = await apiGet('/api/health');
  statusChip.textContent = data.ready ? '配置已就绪，可直接使用' : '缺少 Token，请先配置 .env';
}

function bindQuickActions() {
  document.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', async () => {
      const action = button.dataset.action;
      const confirmed = action !== 'auto-bind-coupons' || window.confirm('确定执行一键领券吗？这会实际领取可领优惠券。');
      if (!confirmed) {
        return;
      }

      button.disabled = true;
      try {
        const payload = makeActionPayload(action);
        const data = await apiPost('/api/mcp/call', payload);
        renderStructuredResult(resultBox, action, data.structured);
        ui.appendMessage('assistant', renderActionText(action, data));
      } catch (error) {
        ui.appendMessage('assistant', `操作失败：${error.message}`);
      } finally {
        button.disabled = false;
      }
    });
  });
}

function bindChatForm() {
  chatForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const text = chatInput.value.trim();
    if (!text) {
      return;
    }

    ui.appendMessage('user', text);
    history.push({ role: 'user', content: text });
    chatInput.value = '';
    ui.setLoading(true);

    try {
      const data = await apiPost('/api/chat', { message: text, history });

      if (Array.isArray(data.traces) && data.traces.length > 0) {
        const traceText = data.traces.map((item) => `工具 ${item.tool}: ${item.preview}`).join('\n');
        ui.appendMessage('trace', traceText);
      }

      const reply = data.reply || '已完成。';
      ui.appendMessage('assistant', reply);
      history.push({ role: 'assistant', content: reply });

      if (history.length > 24) {
        history.splice(0, history.length - 24);
      }
    } catch (error) {
      ui.appendMessage('assistant', `请求失败：${error.message}`);
    } finally {
      ui.setLoading(false);
    }
  });
}

function makeActionPayload(action) {
  if (action === 'query-my-coupons') {
    return { name: action, arguments: { page: '1', pageSize: '30' } };
  }

  return { name: action, arguments: {} };
}
