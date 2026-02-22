import { useCallback, useState } from 'react';
import { ChatMessage, ToolCallData } from '../../types';
import { generateId } from './chatUtils';

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    role: 'agent',
    content: '嗨！我是麦当劳智能助手。支持查券/领券/点餐/订单/积分/营养/活动日历。',
    timestamp: new Date()
  }
];

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [isTyping, setIsTyping] = useState(false);

  const pushToolCallMessage = useCallback((data: ToolCallData) => {
    const id = generateId();
    const message: ChatMessage = {
      id,
      role: 'agent',
      content: '',
      type: 'tool',
      data,
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, message]);
    return id;
  }, []);

  const updateToolCallMessage = useCallback((id: string, patch: Partial<ToolCallData>) => {
    setMessages((prev) =>
      prev.map((item) => {
        if (item.id !== id || item.type !== 'tool') {
          return item;
        }
        return {
          ...item,
          data: {
            ...(item.data as ToolCallData),
            ...patch
          }
        };
      })
    );
  }, []);

  const removeMessageById = useCallback((id: string) => {
    setMessages((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushAgentMessage = useCallback((content: string) => {
    const id = generateId();
    const message: ChatMessage = {
      id,
      role: 'agent',
      content,
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, message]);
    return id;
  }, []);

  const updateMessageContent = useCallback((id: string, content: string) => {
    setMessages((prev) =>
      prev.map((item) => {
        if (item.id !== id) {
          return item;
        }
        return { ...item, content };
      })
    );
  }, []);

  const pushWidgetMessage = useCallback((type: ChatMessage['type'], data: any, content: string) => {
    const message: ChatMessage = {
      id: generateId(),
      role: 'agent',
      content,
      type,
      data,
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, message]);
  }, []);

  const pushUserMessage = useCallback((content: string) => {
    const message: ChatMessage = {
      id: `${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, message]);
    return message;
  }, []);

  return {
    messages,
    isTyping,
    setIsTyping,
    pushToolCallMessage,
    updateToolCallMessage,
    removeMessageById,
    pushAgentMessage,
    updateMessageContent,
    pushWidgetMessage,
    pushUserMessage
  };
}
