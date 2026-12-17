import { create } from 'zustand'

const TOKEN_KEY = 'tasktide.sessionToken'

type SessionState = {
  token: string | null
  setToken: (token: string) => void
  clearToken: () => void
}

function readToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export const useSessionStore = create<SessionState>()((set) => ({
  token: readToken(),
  setToken: (token) => {
    try {
      sessionStorage.setItem(TOKEN_KEY, token)
    } catch {
      // Keep the session in memory if browser storage is unavailable.
    }
    set({ token })
  },
  clearToken: () => {
    try {
      sessionStorage.removeItem(TOKEN_KEY)
    } catch {
      // Still end the in-memory session if browser storage is unavailable.
    }
    set({ token: null })
  },
}))
