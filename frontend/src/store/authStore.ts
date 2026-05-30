import { create } from 'zustand';
import { User } from '@/types';
import { setAuthData, clearAuthData, getStoredUser } from '@/lib/auth';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isRTL: boolean;
  isDarkMode: boolean;
  login: (user: User, access: string, refresh: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  toggleRTL: () => void;
  toggleDarkMode: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isRTL: false,
  isDarkMode: false,

  login: (user, access, refresh) => {
    setAuthData(access, refresh, user);
    set({ user, isAuthenticated: true });
  },

  logout: () => {
    clearAuthData();
    set({ user: null, isAuthenticated: false });
  },

  setUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },

  toggleRTL: () => {
    set((state) => {
      const newRTL = !state.isRTL;
      document.documentElement.classList.toggle('rtl', newRTL);
      document.documentElement.dir = newRTL ? 'rtl' : 'ltr';
      localStorage.setItem('isRTL', String(newRTL));
      return { isRTL: newRTL };
    });
  },

  toggleDarkMode: () => {
    set((state) => {
      const newDark = !state.isDarkMode;
      document.documentElement.classList.toggle('dark', newDark);
      localStorage.setItem('darkMode', String(newDark));
      return { isDarkMode: newDark };
    });
  },

  initialize: () => {
    const user = getStoredUser();
    const darkMode = localStorage.getItem('darkMode') === 'true';
    const isRTL = localStorage.getItem('isRTL') === 'true';
    if (darkMode) document.documentElement.classList.add('dark');
    if (isRTL) {
      document.documentElement.classList.add('rtl');
      document.documentElement.dir = 'rtl';
    }
    set({
      user,
      isAuthenticated: !!user,
      isDarkMode: darkMode,
      isRTL,
    });
  },
}));
