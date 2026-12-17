import { create } from 'zustand';

const TOKEN_KEY = 'tasktide_token';

function readInitialToken(): string | null {
  const stored = sessionStorage.getItem(TOKEN_KEY);
  if (!stored) {
    return null;
  }

  const trimmed = stored.trim();
  return trimmed ? trimmed : null;
}

interface AuthState {
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: readInitialToken(),

  login: (token) => {
    const trimmed = token.trim();
    if (!trimmed) {
      return;
    }

    sessionStorage.setItem(TOKEN_KEY, trimmed);
    set({ token: trimmed });
  },

  logout: () => {
    sessionStorage.removeItem(TOKEN_KEY);
    set({ token: null });
  },
}));
