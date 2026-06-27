import { create } from 'zustand';

export const useCallStore = create((set) => ({
  activeCall: null,
  incomingCall: null,
  isCallOpen: false,
  callHistory: [],
  missedCount: 0,

  setIncomingCall: (call) => set({ incomingCall: call }),
  setActiveCall: (call) => set({ activeCall: call, isCallOpen: !!call }),
  endCall: () => set({ activeCall: null, isCallOpen: false, incomingCall: null }),
  clearIncoming: () => set({ incomingCall: null }),
  setCallHistory: (history) => set({ callHistory: history }),
  setMissedCount: (count) => set({ missedCount: count }),
  incrementMissedCount: () => set((state) => ({ missedCount: state.missedCount + 1 })),
  clearMissedCount: () => set({ missedCount: 0 }),
}));
