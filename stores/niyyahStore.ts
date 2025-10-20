import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export interface NiyyahItem {
  id: number;
  title: string;
  text: string;
  time: string;
  hadith?: string;
  isCustom?: boolean;
  createdAt?: string;
}

export interface CategoryData {
  [key: string]: NiyyahItem[];
}

export interface RecitedNiyyah {
  id: number;
  title: string;
  date: string;
  time: string;
}

interface NiyyahStore {
  categories: CategoryData;
  dailyIntentions: NiyyahItem[];
  recitedNiyyahs: RecitedNiyyah[];
  favorites: number[]; // Array of niyyah IDs
  customNiyyahs: NiyyahItem[];
  currentStreak: number;
  totalDays: number;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchCategories: () => Promise<void>;
  fetchDailyIntentions: () => Promise<void>;
  addRecitedNiyyah: (niyyah: RecitedNiyyah) => Promise<void>;
  setRecitedNiyyahs: (niyyahs: RecitedNiyyah[]) => void;
  loadRecitedNiyyahs: () => Promise<void>;
  clearRecitedNiyyahs: () => Promise<void>;
  calculateStats: () => void;
  
  // New Actions for Favorites
  toggleFavorite: (id: number) => Promise<void>;
  loadFavorites: () => Promise<void>;
  isFavorite: (id: number) => boolean;
  
  // New Actions for Custom Niyyahs
  addCustomNiyyah: (niyyah: Omit<NiyyahItem, 'id' | 'isCustom' | 'createdAt'>) => Promise<void>;
  deleteCustomNiyyah: (id: number) => Promise<void>;
  loadCustomNiyyahs: () => Promise<void>;
}

const API_BASE_URL = require('../data/niyyah.json'); // Use require for local JSON in React Native

const FAVORITES_KEY = '@niyyah_favorites';
const CUSTOM_NIYYAHS_KEY = '@niyyah_custom';

export const useNiyyahStore = create<NiyyahStore>((set, get) => ({
  categories: {},
  dailyIntentions: [],
  recitedNiyyahs: [],
  favorites: [],
  customNiyyahs: [],
  currentStreak: 0,
  totalDays: 0,
  isLoading: false,
  error: null,

  fetchCategories: async () => {
    // Check if categories are already loaded
    const { categories, isLoading } = get();
    if (Object.keys(categories).length > 0 || isLoading) {
      return; // Already loaded or currently loading
    }

    set({ isLoading: true, error: null });
    try {
      // Use require for local JSON file
      const data = API_BASE_URL;
      set({
        categories: data.categories,
        isLoading: false
      });
    } catch (error) {
      set({
        error: 'Failed to fetch categories',
        isLoading: false
      });
      console.error('Error fetching categories:', error);
    }
  },

  fetchDailyIntentions: async () => {
    set({ isLoading: true, error: null });
    try {
      // Use require for local JSON file
      const data = API_BASE_URL;

      // Use the dedicated dailyIntentions array from the API
      const dailyIntentions = data.dailyIntentions || [];

      // Get daily intentions based on date
      const today = new Date().getDate();
      const dailyCount = 5; // Show 5 daily intentions
      const startIndex = (today * dailyCount) % dailyIntentions.length;
      const selectedDailyIntentions = [];

      for (let i = 0; i < dailyCount && i < dailyIntentions.length; i++) {
        selectedDailyIntentions.push(dailyIntentions[(startIndex + i) % dailyIntentions.length]);
      }

      set({
        dailyIntentions: selectedDailyIntentions,
        isLoading: false
      });
    } catch (error) {
      set({
        error: 'Failed to fetch daily intentions',
        isLoading: false
      });
      console.error('Error fetching daily intentions:', error);
    }
  },

  addRecitedNiyyah: async (niyyah: RecitedNiyyah) => {
    try {
      const { recitedNiyyahs } = get();
      const updatedRecitedNiyyahs = [...recitedNiyyahs, niyyah];

      // In a real app, this would be an API call
      // For now, we'll use AsyncStorage through a separate function
      // but we'll update the store immediately for UI responsiveness

      set({ recitedNiyyahs: updatedRecitedNiyyahs });
      get().calculateStats();
    } catch (error) {
      console.error('Error adding recited niyyah:', error);
    }
  },

  setRecitedNiyyahs: (niyyahs: RecitedNiyyah[]) => {
    set({ recitedNiyyahs: niyyahs });
    get().calculateStats();
  },

  loadRecitedNiyyahs: async () => {
    set({ isLoading: true, error: null });
    try {
      // This will be handled by AsyncStorage in the component
      // but we keep it here for consistency
      set({ isLoading: false });
    } catch (error) {
      set({
        error: 'Failed to load recited niyyahs',
        isLoading: false
      });
      console.error('Error loading recited niyyahs:', error);
    }
  },

  clearRecitedNiyyahs: async () => {
    try {
      set({
        recitedNiyyahs: [],
        currentStreak: 0,
        totalDays: 0
      });
    } catch (error) {
      console.error('Error clearing recited niyyahs:', error);
    }
  },

  calculateStats: () => {
    const { recitedNiyyahs } = get();
    const uniqueDays = new Set(recitedNiyyahs.map(n => n.date)).size;
    set({ totalDays: uniqueDays });

    // Calculate current streak (simplified)
    const sortedDates = [...new Set(recitedNiyyahs.map(n => n.date))].sort();
    let streak = 0;
    const now = new Date();

    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(now);
      checkDate.setDate(now.getDate() - i);
      const dateStr = checkDate.toDateString();

      if (sortedDates.includes(dateStr)) {
        streak++;
      } else {
        break;
      }
    }

    set({ currentStreak: streak });
  },

  // ============ Favorites Functions ============
  
  toggleFavorite: async (id: number) => {
    try {
      const { favorites } = get();
      let updatedFavorites: number[];
      
      if (favorites.includes(id)) {
        // Remove from favorites
        updatedFavorites = favorites.filter(fav => fav !== id);
      } else {
        // Add to favorites
        updatedFavorites = [...favorites, id];
      }
      
      // Save to AsyncStorage
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
      set({ favorites: updatedFavorites });
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  },

  loadFavorites: async () => {
    try {
      const favoritesJson = await AsyncStorage.getItem(FAVORITES_KEY);
      if (favoritesJson) {
        const favorites = JSON.parse(favoritesJson);
        set({ favorites });
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  },

  isFavorite: (id: number) => {
    const { favorites } = get();
    return favorites.includes(id);
  },

  // ============ Custom Niyyahs Functions ============
  
  addCustomNiyyah: async (niyyah: Omit<NiyyahItem, 'id' | 'isCustom' | 'createdAt'>) => {
    try {
      const { customNiyyahs, favorites } = get();
      
      // Generate new ID (using timestamp to ensure uniqueness)
      const newId = Date.now();
      
      const newNiyyah: NiyyahItem = {
        ...niyyah,
        id: newId,
        isCustom: true,
        createdAt: new Date().toISOString(),
      };
      
      const updatedCustomNiyyahs = [...customNiyyahs, newNiyyah];
      
      // Automatically add to favorites
      const updatedFavorites = [...favorites, newId];
      
      // Save to AsyncStorage
      await AsyncStorage.setItem(CUSTOM_NIYYAHS_KEY, JSON.stringify(updatedCustomNiyyahs));
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
      
      set({ 
        customNiyyahs: updatedCustomNiyyahs,
        favorites: updatedFavorites
      });
    } catch (error) {
      console.error('Error adding custom niyyah:', error);
    }
  },

  deleteCustomNiyyah: async (id: number) => {
    try {
      const { customNiyyahs, favorites } = get();
      
      const updatedCustomNiyyahs = customNiyyahs.filter(n => n.id !== id);
      
      // Also remove from favorites if it was favorited
      const updatedFavorites = favorites.filter(fav => fav !== id);
      
      // Save to AsyncStorage
      await AsyncStorage.setItem(CUSTOM_NIYYAHS_KEY, JSON.stringify(updatedCustomNiyyahs));
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
      
      set({ 
        customNiyyahs: updatedCustomNiyyahs,
        favorites: updatedFavorites
      });
    } catch (error) {
      console.error('Error deleting custom niyyah:', error);
    }
  },

  loadCustomNiyyahs: async () => {
    try {
      const customNiyyahsJson = await AsyncStorage.getItem(CUSTOM_NIYYAHS_KEY);
      if (customNiyyahsJson) {
        const customNiyyahs = JSON.parse(customNiyyahsJson);
        set({ customNiyyahs });
      }
    } catch (error) {
      console.error('Error loading custom niyyahs:', error);
    }
  },
}));