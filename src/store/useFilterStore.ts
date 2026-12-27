import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type FilterState = {
  searchQuery: string;
  category: string;
  setSearchQuery: (query: string) => void;
  setCategory: (category: string) => void;
  clearFilters: () => void;
};

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      searchQuery: '',
      category: 'All',
      setSearchQuery: (query) => set({ searchQuery: query }),
      setCategory: (cat) => set({ category: cat }),
      clearFilters: () => set({ searchQuery: '', category: 'All' }),
    }),
    {
      name: 'tutorhub:filter:v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
