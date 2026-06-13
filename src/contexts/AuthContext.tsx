import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import type { AppUser } from '../types'
import { isDemoMode, isSupabaseConfigured, supabase } from '../lib/supabase'

export const SUPER_ADMIN_EMAIL = 'hamza_klopic@hotmail.com'
const SUPER_ADMIN_ROLE = 'super_admin'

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

function toAppUser(authUser: User | null | undefined): AppUser | null {
  const email = authUser?.email?.trim().toLowerCase()
  if (
    !authUser ||
    email !== SUPER_ADMIN_EMAIL ||
    authUser.app_metadata.role !== SUPER_ADMIN_ROLE
  ) {
    return null
  }

  return { id: authUser.id, email, role: SUPER_ADMIN_ROLE }
}

function readDemoUser(): AppUser | null {
  try {
    const saved = localStorage.getItem(DEMO_SESSION_KEY)
    if (!saved) return null
    const parsed = JSON.parse(saved) as Partial<AppUser>
    return typeof parsed.id === 'string' && typeof parsed.email === 'string'
      ? { id: parsed.id, email: parsed.email, role: SUPER_ADMIN_ROLE }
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

    void supabase!.auth.getUser()
      .then(async ({ data, error }) => {
        if (error || !data.user) {
          setUser(null)
          return
        }

        const appUser = toAppUser(data.user)
        if (!appUser) {
          await supabase!.auth.signOut()
          setUser(null)
          return
        }

        const { data: refreshed } = await supabase!.auth.refreshSession()
        setUser(toAppUser(refreshed.user) ?? appUser)
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false))

    const { data: listener } = supabase!.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') return
      const appUser = toAppUser(session?.user)
      setUser(appUser)
      setLoading(false)

      if (session?.user && !appUser) {
        setTimeout(() => { void supabase!.auth.signOut() }, 0)
      }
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
        const demoUser: AppUser = { id: 'demo-user', email: email || 'demo@mekteb.ba', role: SUPER_ADMIN_ROLE }
        localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoUser))
        setUser(demoUser)
        return
      }
      if (!supabase) throw new Error('Supabase nije konfigurisan. Dodajte vrijednosti u .env datoteku.')
      if (email.trim().toLowerCase() !== SUPER_ADMIN_EMAIL) {
        throw new Error('Ovaj korisnički račun nema pristup aplikaciji.')
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: SUPER_ADMIN_EMAIL,
        password
      })
      if (error) throw error
      const appUser = toAppUser(data.user)
      if (!appUser) {
        await supabase.auth.signOut()
        throw new Error('Ovaj korisnički račun nema pristup aplikaciji.')
      }
      setUser(appUser)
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
