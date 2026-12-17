import { create } from 'zustand';

const TOKEN_KEY = 'tasktide_token';

interface AuthState {
  token: string | null;
  setToken: (token: string) => void;
  clearToken: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: sessionStorage.getItem(TOKEN_KEY),

  setToken: (token) => {
    const cleanToken = token.trim();
    if (!cleanToken) {
      sessionStorage.removeItem(TOKEN_KEY);
      set({ token: null });
      return;
    }

    sessionStorage.setItem(TOKEN_KEY, cleanToken);
    set({ token: cleanToken });
  },

  clearToken: () => {
    sessionStorage.removeItem(TOKEN_KEY);
    set({ token: null });
  },
}));
