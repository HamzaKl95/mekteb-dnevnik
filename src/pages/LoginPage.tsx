import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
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
    <div className="relative min-h-dvh overflow-hidden bg-forest-950 px-5 pb-8 pt-[max(2rem,env(safe-area-inset-top))]">
      <div className="absolute -right-28 -top-24 h-80 w-80 rounded-full border border-gold-300/10" />
      <div className="absolute -right-12 -top-10 h-52 w-52 rounded-full border border-gold-300/10" />
      <div className="relative mx-auto flex min-h-[calc(100dvh-4rem)] max-w-md flex-col">
        <Logo light />

        <div className="my-auto py-10">
          <div className="mb-7">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-300">Dobro došli</p>
            <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight text-white">Vaš miran prostor za praćenje napretka.</h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-forest-100/80">Djeca, gradivo, časovi i prisustvo na jednom sigurnom mjestu.</p>
          </div>

          <form onSubmit={handleSubmit} className="rounded-[2rem] bg-white p-5 shadow-2xl shadow-black/20">
            {demoMode && (
              <div className="mb-4 rounded-2xl border border-gold-200 bg-gold-50 px-4 py-3 text-sm text-gold-600">
                Demo režim je aktivan. Uneseni podaci ostaju samo na ovom uređaju.
              </div>
            )}
            {!configured && (
              <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-800">
                Supabase nije konfigurisan. Dodajte podatke u <code>.env</code> ili eksplicitno uključite demo režim.
              </div>
            )}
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
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center text-slate-400" aria-label={showPassword ? 'Sakrij lozinku' : 'Prikaži lozinku'}>
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </label>

            <Button type="submit" loading={loading} disabled={!configured} fullWidth className="mt-6">Prijavi se</Button>
          </form>
        </div>

        <p className="text-center text-xs text-forest-200/60">Privatna aplikacija • Zaštićeno Supabase autentikacijom</p>
      </div>
    </div>
  )
}
