import { create } from 'zustand';

const TOKEN_STORAGE_KEY = 'tasktide_token';

interface AuthState {
  token: string | null;
  setToken: (token: string) => void;
  clearToken: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: sessionStorage.getItem(TOKEN_STORAGE_KEY) || null,

  setToken: (token) => {
    const trimmedToken = token.trim();
    if (!trimmedToken) return;
    sessionStorage.setItem(TOKEN_STORAGE_KEY, trimmedToken);
    set({ token: trimmedToken });
  },

  clearToken: () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    set({ token: null });
  },
}));
