import { useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { useChatStore } from '../store/chatStore';
import { useNotificationStore } from '../store/notificationStore';
import { useCallStore } from '../store/callStore';
import { useAuth } from '../contexts/AuthContext';
import { callService } from '../services/callService';
import toast from 'react-hot-toast';

// Global socket event listener — call once at app level
export const useSocketEvents = () => {
  const { socket } = useSocket();
  const { user } = useAuth();
  const {
    addMessage, updateMessage, deleteMessage,
    setTyping, addConversation, updateConversation, updateParticipantStatus,
  } = useChatStore();
  const { addNotification } = useNotificationStore();
  const {
    setIncomingCall,
    setCallHistory,
    setMissedCount,
    incrementMissedCount,
  } = useCallStore();

  useEffect(() => {
    if (!socket || !user) return;

    const loadCallHistory = async () => {
      try {
        const { data } = await callService.getHistory();
        const calls = data.data.calls || [];
        setCallHistory(calls);
        setMissedCount(calls.filter((call) => call.status === 'rejected').length);
      } catch (err) {
        console.error('Unable to load call history:', err);
      }
    };

    loadCallHistory();

    const handlers = {
      'message:new': ({ message, conversationId }) => {
        addMessage(conversationId, message);
      },
      'message:edited': ({ messageId, content, editedAt, conversationId }) => {
        updateMessage(conversationId, messageId, { content, isEdited: true, editedAt });
      },
      'message:deleted': ({ messageId, conversationId }) => {
        deleteMessage(conversationId, messageId);
      },
      'message:reaction': ({ messageId, conversationId, reactions }) => {
        updateMessage(conversationId, messageId, { reactions });
      },
      'message:seen': ({ messageIds, conversationId, userId }) => {
        messageIds.forEach((id) => {
          updateMessage(conversationId, id, (prev) => {
            if (!prev) return prev;
            const existing = prev.seenBy || [];
            if (existing.some(s => s.user === userId || s.user?._id === userId)) return prev;
            return { seenBy: [...existing, { user: userId, seenAt: new Date() }] };
          });
        });
      },
      'typing:start': ({ userId, conversationId }) => {
        if (userId !== user._id) setTyping(conversationId, userId, true);
      },
      'typing:stop': ({ userId, conversationId }) => {
        if (userId !== user._id) setTyping(conversationId, userId, false);
      },
      'conversation:new': ({ conversation }) => {
        addConversation(conversation);
      },
      'notification:new': ({ notification }) => {
        addNotification(notification);
        toast(notification.body, {
          icon: '🔔',
          duration: 4000,
        });
      },
      'call:incoming': (callData) => {
        setIncomingCall(callData);
      },
      'call:rejected': () => {
        incrementMissedCount();
      },
      'presence:online': ({ userId: uid }) => {
        updateParticipantStatus(uid, 'online');
      },
      'presence:offline': ({ userId: uid }) => {
        updateParticipantStatus(uid, 'offline');
      },
    };

    Object.entries(handlers).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    return () => {
      Object.keys(handlers).forEach(event => socket.off(event));
    };
  }, [socket, user]);
};

export default useSocketEvents;
