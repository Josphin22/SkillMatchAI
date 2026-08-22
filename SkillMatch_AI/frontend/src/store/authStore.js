import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
    persist(
        (set) => ({
            user: null,
            role: null, // 'CANDIDATE', 'RECRUITER', 'ADMIN'
            isAuthenticated: false,

            login: (userData, role) => set({ user: userData, role: role ? role.toUpperCase() : null, isAuthenticated: true }),
            logout: () => set({ user: null, role: null, isAuthenticated: false }),
            updateUser: (updates) => set((state) => ({ user: { ...state.user, ...updates } }))
        }),
        {
            name: 'skillmatch-auth', // name of item in the storage (must be unique)
        }
    )
);
