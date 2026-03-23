// Global State Management with Zustand
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Types
export interface Wallpaper {
  id: string;
  title: string;
  slug: string;
  description?: string;
  filename: string;
  filePath: string;
  thumbnail?: string;
  width: number;
  height: number;
  fileSize: number;
  type: 'DESKTOP' | 'MOBILE' | 'BOTH';
  averageRating: number;
  totalRatings: number;
  viewCount: number;
  downloadCount: number;
  isNsfw: boolean;
  categoryId: string;
  category?: { id: string; name: string; slug: string };
  tags?: { id: string; name: string; slug: string }[];
  author?: string;
  source?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  isNsfw: boolean;
  usageCount: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string;
  isNsfw: boolean;
  wallpaperCount?: number;
}

export interface Theme {
  id: string;
  name: string;
  slug: string;
  isDefault: boolean;
}

export interface Settings {
  siteName: string;
  siteDescription: string;
  footerText: string;
  showNsfwByDefault: boolean;
  defaultTheme: string;
  wallpapersPerPage: number;
  enableRatings: boolean;
  enableDownloads: boolean;
  maintenanceMode: boolean;
}

// User Session Token
interface UserState {
  sessionToken: string | null;
  setSessionToken: (token: string) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      sessionToken: null,
      setSessionToken: (token) => set({ sessionToken: token }),
    }),
    {
      name: 'user-session',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);

// Theme State
interface ThemeState {
  currentTheme: string;
  setTheme: (theme: string) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      currentTheme: 'cyber-purple',
      setTheme: (theme) => set({ currentTheme: theme }),
    }),
    {
      name: 'theme-storage',
    }
  )
);

// NSFW Filter State
interface NsfwState {
  showNsfw: boolean;
  toggleNsfw: () => void;
  setShowNsfw: (value: boolean) => void;
}

export const useNsfwStore = create<NsfwState>()(
  persist(
    (set) => ({
      showNsfw: false,
      toggleNsfw: () => set((state) => ({ showNsfw: !state.showNsfw })),
      setShowNsfw: (value) => set({ showNsfw: value }),
    }),
    {
      name: 'nsfw-filter',
    }
  )
);

// Wallpaper Preview State
interface PreviewState {
  isOpen: boolean;
  wallpaper: Wallpaper | null;
  openPreview: (wallpaper: Wallpaper) => void;
  closePreview: () => void;
}

export const usePreviewStore = create<PreviewState>((set) => ({
  isOpen: false,
  wallpaper: null,
  openPreview: (wallpaper) => set({ isOpen: true, wallpaper }),
  closePreview: () => set({ isOpen: false, wallpaper: null }),
}));

// Filter State
interface FilterState {
  category: string | null;
  type: 'all' | 'DESKTOP' | 'MOBILE' | 'BOTH';
  tags: string[];
  sortBy: 'createdAt' | 'averageRating' | 'downloadCount' | 'viewCount';
  sortOrder: 'asc' | 'desc';
  page: number;
  search: string;
  setCategory: (category: string | null) => void;
  setType: (type: FilterState['type']) => void;
  setTags: (tags: string[]) => void;
  addTag: (tag: string) => void;
  removeTag: (tag: string) => void;
  toggleTag: (tag: string) => void;
  setSort: (sortBy: FilterState['sortBy'], sortOrder: FilterState['sortOrder']) => void;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  resetFilters: () => void;
}

// Default filter values (only data, not functions)
const defaultFilterValues = {
  category: null,
  type: 'all' as const,
  tags: [],
  sortBy: 'createdAt' as const,
  sortOrder: 'desc' as const,
  page: 1,
  search: '',
};

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      ...defaultFilterValues,
      setCategory: (category) => set({ category, page: 1 }),
      setType: (type) => set({ type, page: 1 }),
      setTags: (tags) => set({ tags, page: 1 }),
      addTag: (tag) => set((state) => ({ 
        tags: state.tags.includes(tag) ? state.tags : [...state.tags, tag],
        page: 1 
      })),
      removeTag: (tag) => set((state) => ({ 
        tags: state.tags.filter(t => t !== tag),
        page: 1 
      })),
      toggleTag: (tag) => set((state) => ({ 
        tags: state.tags.includes(tag) 
          ? state.tags.filter(t => t !== tag) 
          : [...state.tags, tag],
        page: 1 
      })),
      setSort: (sortBy, sortOrder) => set({ sortBy, sortOrder, page: 1 }),
      setPage: (page) => set({ page }),
      setSearch: (search) => set({ search, page: 1 }),
      resetFilters: () => set({ ...defaultFilterValues }),
    }),
    {
      name: 'wallpaper-filters',
      partialize: (state) => ({
        category: state.category,
        type: state.type,
        tags: state.tags,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder,
      }),
    }
  )
);

// Admin State
interface AdminState {
  isAuthenticated: boolean;
  token: string | null;
  admin: { id: string; username: string } | null;
  login: (token: string, admin: { id: string; username: string }) => void;
  logout: () => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      token: null,
      admin: null,
      login: (token, admin) => set({ isAuthenticated: true, token, admin }),
      logout: () => set({ isAuthenticated: false, token: null, admin: null }),
    }),
    {
      name: 'admin-session',
    }
  )
);

// Loading State
interface LoadingState {
  isLoading: boolean;
  loadingText: string;
  setLoading: (isLoading: boolean, text?: string) => void;
}

export const useLoadingStore = create<LoadingState>((set) => ({
  isLoading: false,
  loadingText: 'Загрузка...',
  setLoading: (isLoading, text = 'Загрузка...') => set({ isLoading, loadingText: text }),
}));
