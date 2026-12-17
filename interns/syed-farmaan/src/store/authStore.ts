import { create } from 'zustand';

// One key for every read and write, so they can never drift apart.
const TOKEN_KEY = 'tasktide.token';

type AuthState = {
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()((set) => ({
  // Runs once when the app starts: after F5, the token comes back from sessionStorage.
  token: sessionStorage.getItem(TOKEN_KEY),

  login: (token) => {
    sessionStorage.setItem(TOKEN_KEY, token);
    set({ token });
  },

  logout: () => {
    sessionStorage.removeItem(TOKEN_KEY);
    set({ token: null });
  },
}));
