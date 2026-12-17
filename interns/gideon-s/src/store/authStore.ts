// Keeps the GoREST token in memory and in this browser tab's session.
import { create } from 'zustand'

type AuthState = {
  token: string | null
  login: (token: string) => void
  logout: () => void
}

const tokenKey = 'tasktide_token'

export const useAuthStore = create<AuthState>((set) => ({
  token: sessionStorage.getItem(tokenKey),
  login: (token) => {
    sessionStorage.setItem(tokenKey, token)
    set({ token })
  },
  logout: () => {
    sessionStorage.removeItem(tokenKey)
    set({ token: null })
  },
}))
