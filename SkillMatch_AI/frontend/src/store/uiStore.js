import { create } from 'zustand';

export const useUiStore = create((set) => ({
    loading: false,
    activeModal: null, // string identifier for modal
    sidebarCollapsed: false,
    themeMode: 'light', // 'light' or 'dark'

    setLoading: (isLoading) => set({ loading: isLoading }),
    toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    openModal: (modalName) => set({ activeModal: modalName }),
    closeModal: () => set({ activeModal: null }),
    toggleTheme: () => set((state) => {
        const newTheme = state.themeMode === 'light' ? 'dark' : 'light';
        // Side effect: update document classes
        if (newTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        return { themeMode: newTheme };
    }),
}));
