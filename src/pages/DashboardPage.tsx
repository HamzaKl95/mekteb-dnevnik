import { ArrowRight, BookMarked, CalendarCheck, GraduationCap, Plus, UserPlus, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../components/Card'
import { ProgressCard } from '../components/ProgressCard'
import { useData } from '../contexts/DataContext'
import { formatDate } from '../lib/utils'

export function DashboardPage() {
  const { children, progress, lessons, attendance } = useData()
  const activeChildren = children.filter((child) => child.status === 'aktivan')
  const presentCount = attendance.filter((entry) => entry.status === 'prisutan' || entry.status === 'kasnio').length
  const attendanceRate = attendance.length ? Math.round((presentCount / attendance.length) * 100) : 0
  const latestLesson = lessons[0]
  const latestProgress = progress[0]
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Dobro jutro' : hour < 18 ? 'Dobar dan' : 'Dobro veče'

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-medium text-gold-600">{new Intl.DateTimeFormat('bs-BA', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-forest-950">{greeting}</h1>
        <p className="mt-1 text-sm text-slate-500">Evo kratkog pregleda vašeg mekteba.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-forest-50 text-forest-700"><Users size={20} /></div>
          <p className="mt-4 text-3xl font-bold text-forest-950">{activeChildren.length}</p>
          <p className="mt-1 text-xs font-medium text-slate-500">Aktivne djece</p>
        </Card>
        <Card className="p-4">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gold-50 text-gold-600"><CalendarCheck size={20} /></div>
          <p className="mt-4 text-3xl font-bold text-forest-950">{attendanceRate}%</p>
          <p className="mt-1 text-xs font-medium text-slate-500">Prisustvo ukupno</p>
        </Card>
      </div>

      <section className="mt-7">
        <h2 className="mb-3 text-lg font-bold text-forest-950">Brze akcije</h2>
        <div className="grid grid-cols-3 gap-3">
          <Link to="/children/new" className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-3xl bg-forest-900 px-2 text-center text-xs font-semibold text-white shadow-lg shadow-forest-900/15 active:scale-[0.98]">
            <UserPlus size={23} /> Dodaj dijete
          </Link>
          <Link to="/lessons/new" className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-3xl border border-forest-100 bg-white px-2 text-center text-xs font-semibold text-forest-900 shadow-card active:scale-[0.98]">
            <BookMarked size={23} /> Novi čas
          </Link>
          <Link to="/progress/new" className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-3xl border border-gold-100 bg-gold-50 px-2 text-center text-xs font-semibold text-gold-600 active:scale-[0.98]">
            <GraduationCap size={23} /> Unos gradiva
          </Link>
        </div>
      </section>

      {latestLesson && (
        <section className="mt-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-forest-950">Zadnji čas</h2>
            <Link to="/lessons" className="flex items-center gap-1 text-xs font-semibold text-forest-700">Svi časovi <ArrowRight size={14} /></Link>
          </div>
          <Link to={`/lessons/${latestLesson.id}`}>
            <Card className="overflow-hidden bg-forest-900 p-0 text-white">
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-forest-100">
                  <span className="rounded-full bg-white/10 px-3 py-1 font-semibold">{latestLesson.grupa}</span>
                  <span>{formatDate(latestLesson.datum)}</span>
                </div>
                <h3 className="mt-5 text-xl font-semibold leading-snug">{latestLesson.tema_casa}</h3>
                {latestLesson.domaci_zadatak && <p className="mt-3 line-clamp-2 text-sm leading-6 text-forest-100">Domaći: {latestLesson.domaci_zadatak}</p>}
              </div>
              <div className="flex items-center justify-between border-t border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-gold-300">
                Otvori prisustvo <ArrowRight size={17} />
              </div>
            </Card>
          </Link>
        </section>
      )}

      {latestProgress && (
        <section className="mt-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-forest-950">Zadnji napredak</h2>
            <Link to="/progress" className="flex items-center gap-1 text-xs font-semibold text-forest-700">Historija <ArrowRight size={14} /></Link>
          </div>
          <ProgressCard entry={latestProgress} childName={children.find((child) => child.id === latestProgress.child_id)?.ime_prezime} compact />
        </section>
      )}

      {!children.length && (
        <Link to="/children/new" className="mt-7 flex items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-forest-200 py-8 text-sm font-semibold text-forest-700">
          <Plus size={18} /> Dodajte prvo dijete
        </Link>
      )}
    </div>
  )
}
