import { BookOpenCheck, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Sparkles } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Logo } from '../components/Logo'
import { SUPER_ADMIN_EMAIL, useAuth } from '../contexts/AuthContext'

export function LoginPage() {
  const { user, signIn, demoMode, configured } = useAuth()
  const [email, setEmail] = useState(demoMode ? 'demo@mekteb.ba' : SUPER_ADMIN_EMAIL)
  const [password, setPassword] = useState(demoMode ? 'demo1234' : '')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (user) return <Navigate to="/" replace />

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Prijava nije uspjela.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-dvh overflow-hidden bg-forest-950 px-4 pb-6 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-6">
      <div className="absolute -right-28 -top-24 h-80 w-80 rounded-full border border-gold-300/10" />
      <div className="absolute -right-12 -top-10 h-52 w-52 rounded-full border border-gold-300/10" />
      <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full border border-forest-200/10" />
      <div className="relative mx-auto flex min-h-[calc(100dvh-2.5rem)] max-w-md flex-col">
        <Logo light />

        <div className="my-auto py-8">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-300/20 bg-white/5 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-gold-300">
              <Sparkles size={14} /> Dobro došli
            </div>
            <h1 className="mt-4 max-w-sm text-[2.35rem] font-bold leading-[1.08] tracking-tight text-white">Miran pregled svakog koraka učenja.</h1>
            <p className="mt-4 max-w-sm text-[15px] leading-6 text-forest-100/80">Djeca, gradivo, časovi i prisustvo na jednom sigurnom mjestu.</p>
          </div>

          <form onSubmit={handleSubmit} className="rounded-[2rem] border border-white/70 bg-white p-5 shadow-2xl shadow-black/20 sm:p-6">
            <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-5">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-50 text-forest-800"><ShieldCheck size={22} /></div>
              <div><h2 className="font-bold text-slate-900">Sigurna prijava</h2><p className="mt-0.5 text-xs text-slate-500">Pristup za administratora mekteba</p></div>
            </div>
            {demoMode && <div className="mb-4 rounded-2xl border border-gold-200 bg-gold-50 px-4 py-3 text-sm text-gold-600">Demo režim je aktivan. Uneseni podaci ostaju samo na ovom uređaju.</div>}
            {!configured && <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-800">Supabase nije konfigurisan. Dodajte podatke u <code>.env</code> ili eksplicitno uključite demo režim.</div>}
            {error && <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Email adresa</span>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
                <input className="field pl-12 read-only:bg-slate-50 read-only:text-slate-500" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} readOnly={!demoMode} required />
              </div>
            </label>

            <label className="mt-4 block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Lozinka</span>
              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
                <input className="field px-12" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-1 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-xl text-slate-400 hover:bg-slate-50" aria-label={showPassword ? 'Sakrij lozinku' : 'Prikaži lozinku'}>
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </label>

            <Button type="submit" loading={loading} disabled={!configured} fullWidth className="mt-6"><BookOpenCheck size={19} /> Prijavi se</Button>
          </form>
        </div>

        <p className="text-center text-xs text-forest-200/60">Privatna aplikacija • Zaštićeno Supabase autentikacijom</p>
      </div>
    </div>
  )
}
