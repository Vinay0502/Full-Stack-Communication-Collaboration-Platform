import { useState, useEffect, useCallback, useRef } from 'react';
import { chatService } from '../services/chatService';
import { useChatStore } from '../store/chatStore';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export const useMessages = (conversationId) => {
  const { user } = useAuth();
  const { socket, emit } = useSocket();
  const { messages, setMessages, addMessage, updateMessage, deleteMessage, setTyping } = useChatStore();
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [sending, setSending] = useState(false);
  const typingTimeout = useRef(null);

  const conversationMessages = messages[conversationId] || [];

  // Load messages
  const loadMessages = useCallback(async (reset = true) => {
    if (!conversationId) return;
    setLoading(true);
    try {
      const params = reset ? {} : { before: conversationMessages[0]?.createdAt };
      const { data } = await chatService.getMessages(conversationId, params);
      const msgs = data.data.messages;
      if (reset) {
        setMessages(conversationId, msgs);
      } else {
        useChatStore.getState().prependMessages(conversationId, msgs);
      }
      setHasMore(data.data.hasMore);

      if (msgs.length > 0) {
        const messageIds = msgs.map(m => m._id);
        chatService.markSeen(conversationId, messageIds).catch(() => {});
      }
    } catch (err) {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [conversationId, conversationMessages]);

  // Join conversation room
  useEffect(() => {
    if (!conversationId || !socket) return;
    emit('conversation:join', conversationId);
    loadMessages(true);

    return () => emit('conversation:leave', conversationId);
  }, [conversationId, socket]);

  // Socket: new message in this conversation
  useEffect(() => {
    if (!socket || !conversationId) return;
    const handleNew = ({ message, conversationId: cid }) => {
      if (cid === conversationId) {
        addMessage(conversationId, message);
      }
    };
    const handleEdited = ({ messageId, content, editedAt, conversationId: cid }) => {
      if (cid === conversationId) {
        updateMessage(conversationId, messageId, { content, isEdited: true, editedAt });
      }
    };
    const handleDeleted = ({ messageId, conversationId: cid }) => {
      if (cid === conversationId) deleteMessage(conversationId, messageId);
    };
    const handleReaction = ({ messageId, conversationId: cid, reactions }) => {
      if (cid === conversationId) {
        updateMessage(conversationId, messageId, { reactions });
      }
    };
    const handleSeen = ({ messageIds, conversationId: cid, userId }) => {
      if (cid !== conversationId) return;
      messageIds.forEach((id) => {
        updateMessage(conversationId, id, (prev) => {
          const existing = prev?.seenBy || [];
          if (existing.some(s => s.user === userId || s.user?._id === userId)) return prev;
          return { seenBy: [...existing, { user: userId, seenAt: new Date() }] };
        });
      });
    };

    socket.on('message:new', handleNew);
    socket.on('message:edited', handleEdited);
    socket.on('message:deleted', handleDeleted);
    socket.on('message:reaction', handleReaction);
    socket.on('message:seen', handleSeen);
    return () => {
      socket.off('message:new', handleNew);
      socket.off('message:edited', handleEdited);
      socket.off('message:deleted', handleDeleted);
      socket.off('message:reaction', handleReaction);
      socket.off('message:seen', handleSeen);
    };
  }, [socket, conversationId]);

  // Send message
  const sendMessage = useCallback(async ({ content, type = 'text', replyTo, media }) => {
    if (!content?.trim() && !media) return;
    setSending(true);
    try {
      await chatService.sendMessage({ conversationId, content, type, replyTo, media });
    } catch (err) {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  }, [conversationId]);

  // Typing indicators
  const startTyping = useCallback(() => {
    emit('typing:start', { conversationId });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      emit('typing:stop', { conversationId });
    }, 3000);
  }, [conversationId, emit]);

  const stopTyping = useCallback(() => {
    clearTimeout(typingTimeout.current);
    emit('typing:stop', { conversationId });
  }, [conversationId, emit]);

  // Edit message
  const editMessage = useCallback(async (messageId, content) => {
    try {
      await chatService.editMessage(messageId, content);
      updateMessage(conversationId, messageId, { content, isEdited: true, editedAt: new Date() });
    } catch {
      toast.error('Failed to edit message');
    }
  }, [conversationId]);

  // Delete message
  const deleteMsg = useCallback(async (messageId, forEveryone = false) => {
    try {
      await chatService.deleteMessage(messageId, forEveryone);
      if (forEveryone) deleteMessage(conversationId, messageId);
    } catch {
      toast.error('Failed to delete message');
    }
  }, [conversationId]);

  return {
    messages: conversationMessages,
    loading,
    hasMore,
    sending,
    loadMessages,
    sendMessage,
    editMessage,
    deleteMessage: deleteMsg,
    startTyping,
    stopTyping,
    loadMore: () => loadMessages(false),
  };
};
