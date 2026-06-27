import api from './api';

export const chatService = {
  // Conversations
  getConversations: (params) => api.get('/conversations', { params }),
  getConversation: (id) => api.get(`/conversations/${id}`),
  createConversation: (data) => api.post('/conversations/create', data),
  deleteConversation: (id) => api.delete(`/conversations/${id}`),

  // Messages
  getMessages: (conversationId, params) => api.get(`/messages/${conversationId}`, { params }),
  sendMessage: (data) => api.post('/messages/send', data),
  editMessage: (messageId, content) => api.patch(`/messages/edit/${messageId}`, { content }),
  deleteMessage: (messageId, forEveryone) =>
    api.delete(`/messages/delete/${messageId}`, { params: { forEveryone } }),
  replyMessage: (messageId, data) => api.post(`/messages/reply/${messageId}`, data),
  reactToMessage: (messageId, emoji) => api.post('/messages/react', { messageId, emoji }),
  forwardMessage: (messageId, targetConversationIds) =>
    api.post(`/messages/forward/${messageId}`, { targetConversationIds }),
  markSeen: (conversationId, messageIds) =>
    api.post('/messages/mark-seen', { conversationId, messageIds }),

  // Users
  searchUsers: (q) => api.get('/users/search', { params: { q } }),
  getProfile: (userId) => api.get(`/users/profile/${userId}`),
  updateProfile: (data) => api.patch('/users/profile', data),
  updatePreferences: (data) => api.patch('/users/profile', data),
  updateStatus: (status) => api.patch('/users/status', { status }),

  // Groups
  createGroup: (data) => api.post('/groups/create', data),
  addMember: (groupId, userId) => api.post('/groups/add-member', { groupId, userId }),
  removeMember: (groupId, userId) => api.delete('/groups/remove-member', { data: { groupId, userId } }),
  updateGroup: (data) => api.patch('/groups/update', data),
  deleteGroup: (groupId) => api.delete(`/groups/delete/${groupId}`),

  // Channels
  createChannel: (data) => api.post('/channels/create', data),
  joinChannel: (channelId, inviteCode) => api.post('/channels/join', { channelId, inviteCode }),
  leaveChannel: (channelId) => api.post('/channels/leave', { channelId }),

  // Uploads
  uploadImage: (file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/uploads/image', form);
  },
  uploadFile: (file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/uploads/file', form);
  },
  uploadVoice: (blob) => {
    const form = new FormData();
    form.append('file', blob, 'voice.webm');
    return api.post('/uploads/voice', form);
  },
};
