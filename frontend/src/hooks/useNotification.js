import { useEffect } from 'react';
import { useNotificationStore } from '../store/notificationStore';
import { notificationService } from '../services/notificationService';

export const useNotification = () => {
  const { notifications, unreadCount, setNotifications, setUnreadCount, markRead, markAllRead } = useNotificationStore();

  const fetchNotifications = async () => {
    try {
      const { data } = await notificationService.getAll();
      setNotifications(data.data.notifications);
      setUnreadCount(data.data.unreadCount);
    } catch (_) {}
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markRead(id);
      markRead(id);
    } catch (_) {}
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      markAllRead();
    } catch (_) {}
  };

  return { notifications, unreadCount, fetchNotifications, markRead: handleMarkRead, markAllRead: handleMarkAllRead };
};
