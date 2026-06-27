// Date helpers
import { format, isToday, isYesterday, formatDistanceToNow, parseISO } from 'date-fns';

export const formatMessageTime = (date) => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'h:mm a');
};

export const formatConversationDate = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (isToday(d)) return format(d, 'h:mm a');
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMM d');
};

export const formatLastSeen = (date) => {
  if (!date) return 'Long time ago';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
};

export const formatFileSize = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

// String helpers
export const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
};

export const truncate = (str, len = 50) => {
  if (!str) return '';
  return str.length > len ? str.slice(0, len) + '...' : str;
};

export const getAvatarColor = (str) => {
  const colors = [
    '#5865f2', '#3ba55d', '#faa61a', '#ed4245',
    '#eb459e', '#57f287', '#fee75c', '#5865f2',
  ];
  let hash = 0;
  for (let i = 0; i < (str || '').length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

// Conversation helpers
export const getConversationName = (conversation, currentUserId) => {
  if (!conversation) return '';
  if (conversation.type !== 'direct') return conversation.name || 'Unnamed';
  const other = conversation.participants?.find(p =>
    (p.user?._id || p.user) !== currentUserId
  );
  return other?.user?.displayName || other?.user?.username || 'Unknown User';
};

export const getConversationAvatar = (conversation, currentUserId) => {
  if (!conversation) return null;
  if (conversation.type !== 'direct') return conversation.avatar;
  const other = conversation.participants?.find(p =>
    (p.user?._id || p.user) !== currentUserId
  );
  return other?.user?.avatar;
};

export const getOtherParticipant = (conversation, currentUserId) => {
  if (!conversation || conversation.type !== 'direct') return null;
  return conversation.participants?.find(p =>
    (p.user?._id || p.user) !== currentUserId
  )?.user;
};

// File type helpers
export const isImageFile = (mimeType) => mimeType?.startsWith('image/');
export const isVideoFile = (mimeType) => mimeType?.startsWith('video/');
export const isAudioFile = (mimeType) => mimeType?.startsWith('audio/');

export const getFileIcon = (mimeType) => {
  if (isImageFile(mimeType)) return '🖼️';
  if (isVideoFile(mimeType)) return '🎬';
  if (isAudioFile(mimeType)) return '🎵';
  if (mimeType?.includes('pdf')) return '📄';
  if (mimeType?.includes('word') || mimeType?.includes('document')) return '📝';
  if (mimeType?.includes('sheet') || mimeType?.includes('excel')) return '📊';
  return '📎';
};

// Validators
export const isValidEmail = (email) =>
  /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email);

export const classNames = (...classes) => classes.filter(Boolean).join(' ');
