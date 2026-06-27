export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const STATUS_COLORS = {
  online: '#3ba55d',
  offline: '#747f8d',
  away: '#faa61a',
  busy: '#ed4245',
  invisible: '#747f8d',
};

export const STATUS_LABELS = {
  online: 'Online',
  offline: 'Offline',
  away: 'Away',
  busy: 'Do Not Disturb',
  invisible: 'Invisible',
};

export const MESSAGE_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  VIDEO: 'video',
  AUDIO: 'audio',
  FILE: 'file',
  SYSTEM: 'system',
  CALL: 'call',
};

export const CONVERSATION_TYPES = {
  DIRECT: 'direct',
  GROUP: 'group',
  CHANNEL: 'channel',
};

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
export const ACCEPTED_FILE_TYPES = [
  'application/pdf', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain', 'text/csv',
];

export const MAX_MESSAGE_LENGTH = 5000;
export const MAX_FILE_SIZE_MB = 10;
export const MESSAGES_PER_PAGE = 50;
