import { ChevronRight, Database, Download, Info, LockKeyhole, LogOut, Mail, ShieldCheck, Smartphone } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { PageHeader } from '../components/PageHeader'
import { useAuth } from '../contexts/AuthContext'
import { useInstallPrompt } from '../hooks/useInstallPrompt'

export function SettingsPage() {
  const { user, signOut, demoMode } = useAuth()
  const { canInstall, installed, install } = useInstallPrompt()
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState('')

  async function handleSignOut() {
    setSigningOut(true)
    setError('')
    try {
      await signOut()
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Odjava nije uspjela.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div>
      <PageHeader title="Postavke" subtitle="Aplikacija i sigurnost" />

      {error && <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <section>
        <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-slate-400">Korisnički račun</p>
        <Card className="p-0">
          <div className="flex items-center gap-3 p-4">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-50 text-forest-700"><Mail size={20} /></div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-slate-400">Prijavljeni korisnik</p>
              <p className="truncate text-sm font-semibold text-slate-800">{user?.email}</p>
              <p className="mt-0.5 text-xs font-medium text-emerald-700">Super administrator</p>
            </div>
            <ShieldCheck className="text-emerald-600" size={20} />
          </div>
        </Card>
      </section>

      <section className="mt-6">
        <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-slate-400">Aplikacija</p>
        <Card className="divide-y divide-slate-100 p-0">
          <button type="button" disabled={!canInstall} onClick={() => void install()} className="flex min-h-16 w-full items-center gap-3 p-4 text-left disabled:opacity-60">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gold-50 text-gold-600"><Download size={20} /></div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-800">Instaliraj na uređaj</p>
              <p className="text-xs text-slate-400">{installed ? 'Aplikacija je već instalirana' : canInstall ? 'Dodaj na početni ekran' : 'Dostupno iz menija preglednika'}</p>
            </div>
            <ChevronRight className="text-slate-300" size={18} />
          </button>
          <div className="flex min-h-16 items-center gap-3 p-4">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-50 text-forest-700"><Smartphone size={20} /></div>
            <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-800">Mobilni prikaz</p><p className="text-xs text-slate-400">Optimizovano za telefon i tablet</p></div>
          </div>
        </Card>
      </section>

      <section className="mt-6">
        <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-slate-400">Podaci i sigurnost</p>
        <Card className="divide-y divide-slate-100 p-0">
          <div className="flex min-h-16 items-center gap-3 p-4">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-50 text-blue-700">{demoMode ? <Database size={20} /> : <LockKeyhole size={20} />}</div>
            <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-800">{demoMode ? 'Lokalni demo podaci' : 'Supabase zaštita'}</p><p className="text-xs text-slate-400">{demoMode ? 'Podaci su samo u ovom pregledniku' : 'RLS ograničava podatke na vaš račun'}</p></div>
          </div>
          <div className="flex min-h-16 items-center gap-3 p-4">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-100 text-slate-600"><Info size={20} /></div>
            <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-800">Mekteb Dnevnik</p><p className="text-xs text-slate-400">Verzija 0.1.0 • PWA</p></div>
          </div>
        </Card>
      </section>

      <Button variant="danger" fullWidth className="mt-6" loading={signingOut} onClick={() => void handleSignOut()}><LogOut size={18} /> Odjavi se</Button>
    </div>
  )
}
