import { create } from 'zustand';

export const useChatStore = create((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messages: {},         // { conversationId: Message[] }
  typingUsers: {},      // { conversationId: userId[] }
  unreadCounts: {},     // { conversationId: number }

  setConversations: (conversations) => set({ conversations }),

  addConversation: (conversation) =>
    set(state => ({
      conversations: [conversation, ...state.conversations.filter(c => c._id !== conversation._id)],
    })),

  updateConversation: (id, updates) =>
    set(state => ({
      conversations: state.conversations.map(c => c._id === id ? { ...c, ...updates } : c),
    })),
  updateParticipantStatus: (userId, status) =>
    set(state => ({
      conversations: state.conversations.map(conv => ({
        ...conv,
        participants: conv.participants?.map(p => {
          const participantId = p.user?._id || p.user;
          return participantId === userId ? { ...p, status } : p;
        }),
      })),
    })),

  setActiveConversation: (id) => set({ activeConversationId: id }),

  setMessages: (conversationId, messages) =>
    set(state => ({
      messages: { ...state.messages, [conversationId]: messages },
    })),

  prependMessages: (conversationId, messages) =>
    set(state => ({
      messages: {
        ...state.messages,
        [conversationId]: [...messages, ...(state.messages[conversationId] || [])],
      },
    })),

  addMessage: (conversationId, message) =>
    set(state => {
      const existing = state.messages[conversationId] || [];
      if (existing.find(m => m._id === message._id)) return state;
      return {
        messages: {
          ...state.messages,
          [conversationId]: [...existing, message],
        },
        conversations: state.conversations.map(c =>
          c._id === conversationId ? { ...c, lastMessage: message, lastActivity: message.createdAt } : c
        ).sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity)),
      };
    }),

  updateMessage: (conversationId, messageId, updates) =>
    set(state => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] || []).map(m =>
          m._id === messageId ? { ...m, ...(typeof updates === 'function' ? updates(m) : updates) } : m
        ),
      },
    })),

  deleteMessage: (conversationId, messageId) =>
    set(state => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] || []).map(m =>
          m._id === messageId ? { ...m, isDeleted: true, content: '' } : m
        ),
      },
    })),

  setTyping: (conversationId, userId, isTyping) =>
    set(state => {
      const current = state.typingUsers[conversationId] || [];
      const updated = isTyping
        ? [...new Set([...current, userId])]
        : current.filter(id => id !== userId);
      return { typingUsers: { ...state.typingUsers, [conversationId]: updated } };
    }),

  incrementUnread: (conversationId) =>
    set(state => ({
      unreadCounts: {
        ...state.unreadCounts,
        [conversationId]: (state.unreadCounts[conversationId] || 0) + 1,
      },
    })),

  clearUnread: (conversationId) =>
    set(state => ({
      unreadCounts: { ...state.unreadCounts, [conversationId]: 0 },
    })),
}));
