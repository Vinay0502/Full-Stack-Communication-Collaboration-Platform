const activeCalls = new Map();
const callHistory = [];

const createCall = (callData) => {
  const now = new Date();
  const call = {
    ...callData,
    status: 'ringing',
    createdAt: now,
    updatedAt: now,
    answeredAt: null,
    endedAt: null,
    duration: null,
  };

  activeCalls.set(call.callId, call);
  callHistory.push(call);
  return call;
};

const getActiveCall = (callId) => activeCalls.get(callId);

const updateCall = (callId, updates) => {
  const call = activeCalls.get(callId) || callHistory.find((c) => c.callId === callId);
  if (!call) return null;

  Object.assign(call, updates, { updatedAt: new Date() });

  if (updates.status === 'ended' || updates.status === 'rejected') {
    activeCalls.delete(callId);
    if (call.answeredAt && call.endedAt) {
      call.duration = Math.round((call.endedAt - call.answeredAt) / 1000);
    }
  }

  return call;
};

const getCallHistoryForUser = (userId) =>
  callHistory
    .filter((call) => call.caller === userId || call.callee === userId)
    .sort((a, b) => b.createdAt - a.createdAt);

module.exports = {
  createCall,
  getActiveCall,
  updateCall,
  getCallHistoryForUser,
};
