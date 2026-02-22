import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { postChatStream } from '../../api/client';
import { ChatHeader } from './ChatHeader';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { QuickActions } from './QuickActions';
import { ChatInput } from './ChatInput';
import { useChat } from './useChat';
import { useQuickActions } from './useQuickActions';
import { toChatHistory } from './chatUtils';

export default function ChatInterface() {
  const chat = useChat();
  const {
    messages,
    isTyping,
    setIsTyping,
    pushToolCallMessage,
    updateToolCallMessage,
    removeMessageById,
    pushAgentMessage,
    updateMessageContent,
    pushUserMessage
  } = chat;

  const { activeAction, selectedAddress, setSelectedAddress, handleQuickAction } = useQuickActions(chat);

  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  async function handleSend(overrideContent?: string) {
    const content = (overrideContent ?? inputValue).trim();
    if (!content || isTyping) {
      return;
    }

    const userMsg = pushUserMessage(content);
    if (!overrideContent) setInputValue('');
    setIsTyping(true);
    const pendingToolId = pushToolCallMessage({
      toolName: 'mcd-mcp · 正在分析并调用工具',
      status: 'running'
    });

    try {
      const history = toChatHistory([...messages, userMsg], selectedAddress);
      let hasToolEvents = false;
      let pendingToolOccupied = false;
      let streamingMessageId = '';
      let streamedReply = '';
      const toolMessageByEventId = new Map<string, string>();

      await postChatStream(content, history, {
        onToolStart: (payload) => {
          hasToolEvents = true;
          const eventId =
            typeof payload?.id === 'string' && payload.id
              ? payload.id
              : `tool-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
          const toolName =
            typeof payload?.tool === 'string' && payload.tool ? payload.tool : 'call_mcp_tool';

          if (!pendingToolOccupied) {
            pendingToolOccupied = true;
            toolMessageByEventId.set(eventId, pendingToolId);
            updateToolCallMessage(pendingToolId, {
              toolName: `mcd-mcp · ${toolName}`,
              status: 'running',
              detail: '正在调用工具...'
            });
            return;
          }

          const messageId = pushToolCallMessage({
            toolName: `mcd-mcp · ${toolName}`,
            status: 'running',
            detail: '正在调用工具...'
          });
          toolMessageByEventId.set(eventId, messageId);
        },
        onToolEnd: (payload) => {
          hasToolEvents = true;
          const eventId = typeof payload?.id === 'string' ? payload.id : '';
          const toolName =
            typeof payload?.tool === 'string' && payload.tool ? payload.tool : 'call_mcp_tool';
          const ok = payload?.ok !== false;
          const detail =
            typeof payload?.preview === 'string' && payload.preview
              ? payload.preview
              : ok
                ? '工具调用完成'
                : '工具调用失败';
          let messageId = eventId ? toolMessageByEventId.get(eventId) : '';

          if (!messageId) {
            if (!pendingToolOccupied) {
              pendingToolOccupied = true;
              messageId = pendingToolId;
            } else {
              messageId = pushToolCallMessage({
                toolName: `mcd-mcp · ${toolName}`,
                status: 'running'
              });
            }
            if (eventId) {
              toolMessageByEventId.set(eventId, messageId);
            }
          }

          updateToolCallMessage(messageId, {
            toolName: `mcd-mcp · ${toolName}`,
            status: ok ? 'success' : 'error',
            detail
          });
        },
        onTextDelta: (payload) => {
          const delta = typeof payload?.delta === 'string' ? payload.delta : '';
          if (!delta) {
            return;
          }
          streamedReply += delta;
          if (!streamingMessageId) {
            streamingMessageId = pushAgentMessage('');
          }
          updateMessageContent(streamingMessageId, streamedReply);
        },
        onDone: (payload) => {
          const finalReply =
            typeof payload?.reply === 'string' && payload.reply
              ? payload.reply
              : streamedReply || '已完成。';
          if (!streamingMessageId) {
            streamingMessageId = pushAgentMessage('');
          }
          updateMessageContent(streamingMessageId, finalReply);
          if (!hasToolEvents) {
            removeMessageById(pendingToolId);
          }
        },
        onError: (payload) => {
          const message =
            typeof payload?.message === 'string' && payload.message
              ? payload.message
              : '流式响应失败';
          updateToolCallMessage(pendingToolId, {
            status: 'error',
            detail: message
          });
          if (!streamingMessageId) {
            streamingMessageId = pushAgentMessage('');
          }
          updateMessageContent(streamingMessageId, message);
        }
      });
    } catch (error) {
      updateToolCallMessage(pendingToolId, {
        status: 'error',
        detail: (error as Error).message
      });
      pushAgentMessage(`请求失败：${(error as Error).message}`);
    } finally {
      setIsTyping(false);
    }
  }

  return (
    <div className="flex flex-col h-full w-full bg-[#F9F9F9] overflow-hidden relative">
      <ChatHeader />

      <div className="chat-scroll flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              msg={msg}
              selectedAddressId={selectedAddress?.addressId}
              selectedStoreName={selectedAddress?.storeName}
              onClaimCoupon={() => void handleQuickAction('claim')}
              onSelectAddress={(address) => {
                setSelectedAddress(address);
                pushAgentMessage(`已切换门店：${address.storeName || address.storeCode}`);
              }}
              onOrder={(text) => void handleSend(text)}
            />
          ))}
        </AnimatePresence>

        <TypingIndicator visible={isTyping} />
        <div ref={messagesEndRef} />
      </div>

      <QuickActions
        activeAction={activeAction}
        disabled={isTyping}
        onAction={(action) => void handleQuickAction(action)}
      />

      <ChatInput
        value={inputValue}
        disabled={isTyping}
        onChange={setInputValue}
        onSend={() => void handleSend()}
      />
    </div>
  );
}
