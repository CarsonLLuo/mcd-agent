export function createChatUi({ chatLog, sendBtn }) {
  function appendMessage(role, text) {
    const node = document.createElement('div');
    node.className = `message ${role}`;
    node.textContent = text;
    chatLog.appendChild(node);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function setLoading(loading) {
    sendBtn.disabled = loading;
    sendBtn.textContent = loading ? '处理中...' : '发送';
  }

  return {
    appendMessage,
    setLoading
  };
}
