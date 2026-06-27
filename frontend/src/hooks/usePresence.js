import { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';

export const usePresence = (userIds = []) => {
  const { socket } = useSocket();
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  useEffect(() => {
    if (!socket) return;

    const handleOnline = ({ userId }) => {
      setOnlineUsers(prev => new Set([...prev, userId]));
    };
    const handleOffline = ({ userId }) => {
      setOnlineUsers(prev => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    };

    socket.on('presence:online', handleOnline);
    socket.on('presence:offline', handleOffline);

    return () => {
      socket.off('presence:online', handleOnline);
      socket.off('presence:offline', handleOffline);
    };
  }, [socket]);

  const isOnline = (userId) => onlineUsers.has(userId);

  return { onlineUsers, isOnline };
};
