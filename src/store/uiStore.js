import { create } from 'zustand';

export const useUIStore = create((set) => ({
  isSidebarOpen: false,
  isDarkMode: false,
  compactView: false,
  searchQuery: '',
  
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebar: (open) => set({ isSidebarOpen: open }),
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
  setDarkMode: (isDark) => set({ isDarkMode: isDark }),
  toggleCompactView: () => set((state) => ({ compactView: !state.compactView })),
  setSearchQuery: (query) => set({ searchQuery: query }),
}));
