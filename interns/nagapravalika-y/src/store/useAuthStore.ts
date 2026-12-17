import { create } from 'zustand';

const TOKEN_STORAGE_KEY = 'tasktide_token';

interface AuthState {
  token: string | null;
  setToken: (token: string) => void;
  clearToken: () => void;
}

function readInitialToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: readInitialToken(),
  setToken: (token) => {
    const trimmed = token.trim();
    sessionStorage.setItem(TOKEN_STORAGE_KEY, trimmed);
    set({ token: trimmed });
  },
  clearToken: () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    set({ token: null });
  },
}));
