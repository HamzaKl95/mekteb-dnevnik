import { BookMarked, GraduationCap, Home, Settings, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { cn } from '../lib/utils'
import { Logo } from './Logo'
import { useAuth } from '../contexts/AuthContext'

const navigation = [
  { to: '/', label: 'Početna', icon: Home, end: true },
  { to: '/children', label: 'Djeca', icon: Users },
  { to: '/lessons', label: 'Časovi', icon: BookMarked },
  { to: '/progress', label: 'Gradivo', icon: GraduationCap },
  { to: '/settings', label: 'Postavke', icon: Settings }
]

export function AppShell() {
  const { demoMode } = useAuth()
  return (
    <div className="mx-auto min-h-dvh max-w-3xl bg-[#f4f6f1]">
      <header className="sticky top-0 z-30 border-b border-forest-900/5 bg-[#f4f6f1]/90 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl sm:px-6">
        <div className="flex items-center justify-between">
          <Logo compact />
          {demoMode && <span className="rounded-full bg-gold-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-600">Demo</span>}
        </div>
      </header>

      <main className="px-4 pb-32 pt-5 sm:px-6">
        <Outlet />
      </main>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 mx-auto max-w-3xl border-t border-slate-100 bg-white/95 px-2 pt-2 shadow-nav backdrop-blur-xl">
        <div className="grid grid-cols-5">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => cn(
                'relative flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-2xl text-[10px] font-semibold transition',
                isActive ? 'text-forest-900' : 'text-slate-400'
              )}
            >
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute top-0 h-1 w-5 rounded-full bg-gold-400" />}
                  <Icon size={21} strokeWidth={isActive ? 2.4 : 1.8} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
