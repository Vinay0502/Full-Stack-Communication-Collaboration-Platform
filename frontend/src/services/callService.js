import api from './api';

export const callService = {
  initiateVoiceCall: (targetUserId, conversationId) =>
    api.post('/calls/voice-call', { targetUserId, conversationId }),
  initiateVideoCall: (targetUserId, conversationId) =>
    api.post('/calls/video-call', { targetUserId, conversationId }),
  answerCall: (callId) => api.post('/calls/answer-call', { callId }),
  rejectCall: (callId) => api.post('/calls/reject-call', { callId }),
  getHistory: () => api.get('/calls/call-history'),
};
