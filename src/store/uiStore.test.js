import { describe, it, expect, beforeEach } from 'vitest';
import { useUIStore } from './uiStore';

describe('uiStore', () => {
  beforeEach(() => {
    useUIStore.setState({
      isSidebarOpen: false,
      isDarkMode: false,
      compactView: false,
      searchQuery: '',
    });
  });

  describe('sidebar', () => {
    it('defaults to closed', () => {
      expect(useUIStore.getState().isSidebarOpen).toBe(false);
    });

    it('toggleSidebar flips the value', () => {
      useUIStore.getState().toggleSidebar();
      expect(useUIStore.getState().isSidebarOpen).toBe(true);
      useUIStore.getState().toggleSidebar();
      expect(useUIStore.getState().isSidebarOpen).toBe(false);
    });

    it('setSidebar sets explicit value', () => {
      useUIStore.getState().setSidebar(true);
      expect(useUIStore.getState().isSidebarOpen).toBe(true);
      useUIStore.getState().setSidebar(false);
      expect(useUIStore.getState().isSidebarOpen).toBe(false);
    });
  });

  describe('dark mode', () => {
    it('defaults to false', () => {
      expect(useUIStore.getState().isDarkMode).toBe(false);
    });

    it('toggleDarkMode flips the value', () => {
      useUIStore.getState().toggleDarkMode();
      expect(useUIStore.getState().isDarkMode).toBe(true);
      useUIStore.getState().toggleDarkMode();
      expect(useUIStore.getState().isDarkMode).toBe(false);
    });

    it('setDarkMode sets explicit value', () => {
      useUIStore.getState().setDarkMode(true);
      expect(useUIStore.getState().isDarkMode).toBe(true);
    });
  });

  describe('compact view', () => {
    it('defaults to false', () => {
      expect(useUIStore.getState().compactView).toBe(false);
    });

    it('toggleCompactView flips the value', () => {
      useUIStore.getState().toggleCompactView();
      expect(useUIStore.getState().compactView).toBe(true);
      useUIStore.getState().toggleCompactView();
      expect(useUIStore.getState().compactView).toBe(false);
    });
  });

  describe('search query', () => {
    it('defaults to empty string', () => {
      expect(useUIStore.getState().searchQuery).toBe('');
    });

    it('setSearchQuery updates the value', () => {
      useUIStore.getState().setSearchQuery('campaign');
      expect(useUIStore.getState().searchQuery).toBe('campaign');
    });

    it('setSearchQuery can clear the value', () => {
      useUIStore.getState().setSearchQuery('test');
      useUIStore.getState().setSearchQuery('');
      expect(useUIStore.getState().searchQuery).toBe('');
    });
  });
});
