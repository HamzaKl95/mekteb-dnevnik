import { Archive, ChevronRight, Database, Download, FileJson, FileSpreadsheet, Info, LockKeyhole, LogOut, Mail, ShieldCheck, Smartphone } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { PageHeader } from '../components/PageHeader'
import { useAuth } from '../contexts/AuthContext'
import { useData } from '../contexts/DataContext'
import { useToast } from '../contexts/ToastContext'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
import { exportAllJson, exportChildrenCsv, exportProgressCsv } from '../lib/exportData'

export function SettingsPage() {
  const { user, signOut, demoMode } = useAuth()
  const { children, progress, lessons, attendance } = useData()
  const { showToast } = useToast()
  const { canInstall, installed, install } = useInstallPrompt()
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState('')

  async function handleSignOut() {
    setSigningOut(true)
    setError('')
    try {
      await signOut()
      showToast('Uspješno ste se odjavili.', 'info')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Odjava nije uspjela.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div>
      <PageHeader title="Postavke" subtitle="Aplikacija, račun i sigurnost" />
      {error && <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <Card className="relative overflow-hidden bg-forest-950 p-5 text-white">
        <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full border border-gold-300/15" />
        <div className="relative flex items-center gap-4"><div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-gold-300/30 bg-white/10 text-gold-300"><ShieldCheck size={25} /></div><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wider text-gold-300">Super administrator</p><p className="mt-1 truncate text-base font-bold">{user?.email}</p><p className="mt-1 text-xs text-forest-100/70">Sigurna Supabase sesija</p></div></div>
      </Card>

      <section className="mt-7">
        <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-slate-400">Aplikacija</p>
        <Card className="divide-y divide-slate-100 p-0">
          <button type="button" disabled={!canInstall} onClick={() => void install()} className="flex min-h-[4.5rem] w-full items-center gap-3 p-4 text-left transition hover:bg-slate-50 disabled:opacity-60"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-50 text-gold-600"><Download size={21} /></div><div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-800">Instaliraj na uređaj</p><p className="mt-0.5 text-xs text-slate-400">{installed ? 'Aplikacija je već instalirana' : canInstall ? 'Dodaj na početni ekran' : 'Dostupno iz menija preglednika'}</p></div><ChevronRight className="text-slate-300" size={18} /></button>
          <div className="flex min-h-[4.5rem] items-center gap-3 p-4"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-50 text-forest-700"><Smartphone size={21} /></div><div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-800">Mobilni PWA prikaz</p><p className="mt-0.5 text-xs text-slate-400">Optimizovano za telefon i tablet</p></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">Aktivno</span></div>
        </Card>
      </section>

      <section className="mt-6">
        <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-slate-400">Podaci i sigurnost</p>
        <Card className="divide-y divide-slate-100 p-0">
          <div className="flex min-h-[4.5rem] items-center gap-3 p-4"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-700">{demoMode ? <Database size={21} /> : <LockKeyhole size={21} />}</div><div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-800">{demoMode ? 'Lokalni demo podaci' : 'Supabase zaštita'}</p><p className="mt-0.5 text-xs text-slate-400">{demoMode ? 'Podaci su samo u ovom pregledniku' : 'Pristup podacima je zaštićen RLS pravilima'}</p></div></div>
          <div className="flex min-h-[4.5rem] items-center gap-3 p-4"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-600"><Mail size={21} /></div><div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-800">Prijavljeni račun</p><p className="mt-0.5 truncate text-xs text-slate-400">{user?.email}</p></div></div>
          <div className="flex min-h-[4.5rem] items-center gap-3 p-4"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-600"><Info size={21} /></div><div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-800">Mekteb Dnevnik</p><p className="mt-0.5 text-xs text-slate-400">Verzija 0.1.0 • Mobilna PWA</p></div></div>
        </Card>
      </section>

      <section className="mt-6">
        <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-slate-400">Backup podataka</p>
        <Card className="divide-y divide-slate-100 p-0">
          <button type="button" onClick={() => { exportChildrenCsv(children); showToast('CSV djece je uspješno izvezen.') }} className="flex min-h-[4.5rem] w-full items-center gap-3 p-4 text-left transition hover:bg-slate-50"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700"><FileSpreadsheet size={21} /></div><div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-800">Export djece CSV</p><p className="mt-0.5 text-xs text-slate-400">Tabela sve djece i osnovnih podataka</p></div><Download className="text-slate-300" size={18} /></button>
          <button type="button" onClick={() => { exportProgressCsv(progress, children); showToast('CSV napretka je uspješno izvezen.') }} className="flex min-h-[4.5rem] w-full items-center gap-3 p-4 text-left transition hover:bg-slate-50"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-700"><Archive size={21} /></div><div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-800">Export napretka CSV</p><p className="mt-0.5 text-xs text-slate-400">Svi unosi napretka sa imenima djece</p></div><Download className="text-slate-300" size={18} /></button>
          <button type="button" onClick={() => { exportAllJson({ children, progress, lessons, attendance }); showToast('JSON backup je uspješno izvezen.') }} className="flex min-h-[4.5rem] w-full items-center gap-3 p-4 text-left transition hover:bg-slate-50"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-50 text-gold-700"><FileJson size={21} /></div><div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-800">Export svih podataka JSON</p><p className="mt-0.5 text-xs text-slate-400">Djeca, napredak, časovi i prisustvo</p></div><Download className="text-slate-300" size={18} /></button>
        </Card>
      </section>

      <Button variant="danger" fullWidth className="mt-6" loading={signingOut} onClick={() => void handleSignOut()}><LogOut size={18} /> Odjavi se</Button>
    </div>
  )
}
