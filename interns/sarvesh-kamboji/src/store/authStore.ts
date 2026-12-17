import { create } from 'zustand'

const SESSION_TOKEN_KEY = 'tasktide-token'

type AuthState = {
  token: string | null
  clearSession: () => void
  setToken: (token: string) => void
}

function readStoredToken(): string | null {
  if (typeof window === 'undefined') {
    return null
  }

  return window.sessionStorage.getItem(SESSION_TOKEN_KEY)
}

export const useAuthStore = create<AuthState>()((set) => ({
  token: readStoredToken(),
  clearSession: () => {
    window.sessionStorage.removeItem(SESSION_TOKEN_KEY)
    set({ token: null })
  },
  setToken: (token) => {
    window.sessionStorage.setItem(SESSION_TOKEN_KEY, token)
    set({ token })
  },
}))
