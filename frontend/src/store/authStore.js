import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  updateUser: (updates) => set(state => ({ user: { ...state.user, ...updates } })),
  clearUser: () => set({ user: null, isAuthenticated: false }),
}));
