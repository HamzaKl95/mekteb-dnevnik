import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppUser } from '../types'
import { isDemoMode, isSupabaseConfigured, supabase } from '../lib/supabase'

interface AuthContextValue {
  user: AppUser | null
  loading: boolean
  demoMode: boolean
  configured: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)
const DEMO_SESSION_KEY = 'mekteb-demo-session'

function readDemoUser() {
  try {
    const saved = localStorage.getItem(DEMO_SESSION_KEY)
    if (!saved) return null
    const parsed = JSON.parse(saved) as Partial<AppUser>
    return typeof parsed.id === 'string' && typeof parsed.email === 'string'
      ? { id: parsed.id, email: parsed.email }
      : null
  } catch {
    try {
      localStorage.removeItem(DEMO_SESSION_KEY)
    } catch {
      // Storage može biti blokiran pravilima preglednika.
    }
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isDemoMode) {
      setUser(readDemoUser())
      setLoading(false)
      return
    }

    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }

    void supabase!.auth.getSession()
      .then(({ data }) => {
        const authUser = data.session?.user
        setUser(authUser ? { id: authUser.id, email: authUser.email ?? '' } : null)
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false))

    const { data: listener } = supabase!.auth.onAuthStateChange((_event, session) => {
      const authUser = session?.user
      setUser(authUser ? { id: authUser.id, email: authUser.email ?? '' } : null)
      setLoading(false)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    demoMode: isDemoMode,
    configured: isDemoMode || isSupabaseConfigured,
    signIn: async (email, password) => {
      if (isDemoMode) {
        const demoUser = { id: 'demo-user', email: email || 'demo@mekteb.ba' }
        localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoUser))
        setUser(demoUser)
        return
      }
      if (!supabase) throw new Error('Supabase nije konfigurisan. Dodajte vrijednosti u .env datoteku.')
      const { error } = await supabase!.auth.signInWithPassword({ email, password })
      if (error) throw error
    },
    signOut: async () => {
      if (isDemoMode) {
        localStorage.removeItem(DEMO_SESSION_KEY)
        setUser(null)
        return
      }
      if (!supabase) return
      const { error } = await supabase!.auth.signOut()
      if (error) throw error
    }
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth mora biti unutar AuthProvider-a')
  return context
}
