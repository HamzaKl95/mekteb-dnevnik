import { BookMarked, GraduationCap, Home, Settings, ShieldCheck, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { cn } from '../lib/utils'
import { Logo } from './Logo'

const navigation = [
  { to: '/', label: 'Početna', icon: Home, end: true },
  { to: '/children', label: 'Djeca', icon: Users },
  { to: '/lessons', label: 'Časovi', icon: BookMarked },
  { to: '/progress', label: 'Gradivo', icon: GraduationCap },
  { to: '/settings', label: 'Postavke', icon: Settings }
]

export function AppShell() {
  const { demoMode, user } = useAuth()
  return (
    <div className="mx-auto min-h-dvh max-w-3xl bg-[#F7F6F1]">
      <header className="sticky top-0 z-30 border-b border-forest-900/[0.06] bg-[#F7F6F1]/90 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl sm:px-6">
        <div className="flex items-center justify-between">
          <Logo compact />
          <div className="flex items-center gap-2">
            {demoMode && <span className="rounded-full bg-gold-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-600">Demo</span>}
            {!demoMode && (
              <div className="flex h-10 items-center gap-2 rounded-2xl border border-forest-100 bg-white px-3 text-forest-800 shadow-sm" title={user?.email}>
                <ShieldCheck size={17} />
                <span className="hidden max-w-36 truncate text-xs font-semibold sm:block">Administrator</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="px-4 pb-32 pt-5 sm:px-6 sm:pt-7">
        <Outlet />
      </main>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 mx-auto max-w-3xl px-2 pt-2">
        <div className="grid grid-cols-5 rounded-t-[1.75rem] border border-b-0 border-slate-100 bg-white/95 px-1 shadow-nav backdrop-blur-xl">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => cn(
                'relative flex min-h-[62px] flex-col items-center justify-center gap-1 rounded-2xl text-[10px] font-bold transition active:scale-95',
                isActive ? 'text-forest-900' : 'text-slate-400 hover:text-slate-600'
              )}
            >
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute top-0 h-1 w-6 rounded-full bg-gold-400" />}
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
