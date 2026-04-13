import { create } from 'zustand';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  designId?: string;
  attachments?: any[];
  createdAt: Date;
}

interface ChatState {
  messages: Message[];
  isTyping: boolean;
  conversationId: string | null;
  
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  setTyping: (typing: boolean) => void;
  setConversationId: (id: string | null) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isTyping: false,
  conversationId: null,
  
  addMessage: (message) => set((state) => ({ 
    messages: [...state.messages, message] 
  })),
  
  setMessages: (messages) => set({ messages }),
  
  setTyping: (typing) => set({ isTyping: typing }),
  
  setConversationId: (id) => set({ conversationId: id }),
  
  clearChat: () => set({ messages: [], conversationId: null }),
}));
