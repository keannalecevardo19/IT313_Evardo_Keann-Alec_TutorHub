import { create } from 'zustand';

type UiState = {
  searchQuery: string;
  selectedCategory: string | null;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string | null) => void;
  resetSessionFilters: () => void;
};

export const useUiStore = create<UiState>((set) => ({
  searchQuery: '',
  selectedCategory: null,
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  resetSessionFilters: () => set({ searchQuery: '', selectedCategory: null }),
}));