import { ArrowRight, BookMarked, CalendarClock, GraduationCap, Plus, RotateCcw, UserPlus, UserRoundCheck, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../components/Card'
import { EmptyState } from '../components/EmptyState'
import { ProgressCard } from '../components/ProgressCard'
import { useData } from '../contexts/DataContext'
import { formatDate } from '../lib/utils'

export function DashboardPage() {
  const { children, progress, lessons } = useData()
  const activeChildren = children.filter((child) => child.status === 'aktivan')
  const latestProgressByChild = new Map<string, (typeof progress)[number]>()
  progress.forEach((entry) => {
    if (!latestProgressByChild.has(entry.child_id)) latestProgressByChild.set(entry.child_id, entry)
  })
  const repeatCount = [...latestProgressByChild.values()].filter((entry) => entry.sljedece_za_nauciti.trim()).length
  const recentThreshold = new Date()
  recentThreshold.setDate(recentThreshold.getDate() - 7)
  const recentProgressCount = progress.filter((entry) => new Date(`${entry.datum}T23:59:59`) >= recentThreshold).length
  const latestLesson = lessons[0]
  const latestProgress = progress.slice(0, 3)
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Dobro jutro' : hour < 18 ? 'Dobar dan' : 'Dobro veče'
  const dateLabel = new Intl.DateTimeFormat('bs-BA', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  const stats = [
    { label: 'Ukupno djece', value: children.length, icon: Users, tone: 'bg-forest-50 text-forest-700' },
    { label: 'Aktivna djeca', value: activeChildren.length, icon: UserRoundCheck, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Unosi zadnjih 7 dana', value: recentProgressCount, icon: CalendarClock, tone: 'bg-blue-50 text-blue-700' },
    { label: 'Trebaju ponoviti', value: repeatCount, icon: RotateCcw, tone: 'bg-gold-50 text-gold-600' }
  ]

  return (
    <div>
      <div className="relative overflow-hidden rounded-[2rem] bg-forest-950 p-5 text-white shadow-xl shadow-forest-950/15">
        <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full border border-gold-300/15" />
        <div className="absolute -right-2 top-5 h-20 w-20 rounded-full border border-gold-300/10" />
        <p className="relative text-xs font-bold uppercase tracking-[0.16em] text-gold-300">{dateLabel}</p>
        <h1 className="relative mt-3 text-3xl font-bold tracking-tight">{greeting}</h1>
        <p className="relative mt-2 max-w-xs text-sm leading-6 text-forest-100/80">Brz pregled mekteba i najvažnijih obaveza za danas.</p>
      </div>

      <section className="mt-5 grid grid-cols-2 gap-3">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} className="min-h-36 p-4">
            <div className={`grid h-10 w-10 place-items-center rounded-2xl ${tone}`}><Icon size={20} /></div>
            <p className="mt-4 text-3xl font-bold tracking-tight text-forest-950">{value}</p>
            <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">{label}</p>
          </Card>
        ))}
      </section>

      <section className="mt-7">
        <div className="section-label"><h2 className="section-title">Brze akcije</h2><span className="text-xs font-medium text-slate-400">Novi unos</span></div>
        <div className="grid grid-cols-3 gap-3">
          <Link to="/children/new" className="flex min-h-28 flex-col items-center justify-center gap-2.5 rounded-[1.5rem] bg-forest-900 px-2 text-center text-xs font-bold text-white shadow-lg shadow-forest-900/15 transition active:scale-[0.98]">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10"><UserPlus size={22} /></span> Dodaj dijete
          </Link>
          <Link to="/lessons/new" className="flex min-h-28 flex-col items-center justify-center gap-2.5 rounded-[1.5rem] border border-forest-100 bg-white px-2 text-center text-xs font-bold text-forest-900 shadow-card transition active:scale-[0.98]">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-50"><BookMarked size={22} /></span> Dodaj čas
          </Link>
          <Link to="/progress/new" className="flex min-h-28 flex-col items-center justify-center gap-2.5 rounded-[1.5rem] border border-gold-100 bg-gold-50 px-2 text-center text-xs font-bold text-gold-600 transition active:scale-[0.98]">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/70"><GraduationCap size={22} /></span> Dodaj napredak
          </Link>
        </div>
      </section>

      {latestLesson && (
        <section className="mt-7">
          <div className="section-label">
            <h2 className="section-title">Zadnji čas</h2>
            <Link to="/lessons" className="flex min-h-10 items-center gap-1 px-2 text-xs font-bold text-forest-700">Svi časovi <ArrowRight size={14} /></Link>
          </div>
          <Link to={`/lessons/${latestLesson.id}`} className="block active:scale-[0.99]">
            <Card className="overflow-hidden bg-forest-900 p-0 text-white">
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-forest-100">
                  <span className="rounded-full bg-white/10 px-3 py-1.5 font-bold text-gold-300">{latestLesson.grupa}</span>
                  <span>{formatDate(latestLesson.datum)}</span>
                </div>
                <h3 className="mt-5 text-xl font-bold leading-snug">{latestLesson.tema_casa}</h3>
                {latestLesson.domaci_zadatak && <p className="mt-3 line-clamp-2 text-sm leading-6 text-forest-100">Domaći: {latestLesson.domaci_zadatak}</p>}
              </div>
              <div className="flex items-center justify-between border-t border-white/10 bg-white/5 px-5 py-3.5 text-sm font-bold text-gold-300">Otvori prisustvo <ArrowRight size={17} /></div>
            </Card>
          </Link>
        </section>
      )}

      <section className="mt-7">
        <div className="section-label">
          <div><h2 className="section-title">Zadnji unosi napretka</h2><p className="mt-0.5 text-xs text-slate-500">Najnovije zabilježene aktivnosti</p></div>
          {progress.length > 0 && <Link to="/progress" className="flex min-h-10 items-center gap-1 px-2 text-xs font-bold text-forest-700">Svi unosi <ArrowRight size={14} /></Link>}
        </div>
        <div className="space-y-3">
          {latestProgress.map((entry) => (
            <Link to={`/children/${entry.child_id}`} key={entry.id} className="block active:scale-[0.99]">
              <ProgressCard entry={entry} childName={children.find((child) => child.id === entry.child_id)?.ime_prezime} compact />
            </Link>
          ))}
        </div>
        {!latestProgress.length && <EmptyState icon={GraduationCap} title="Još nema napretka" description="Dodajte prvi unos nakon časa i ovdje će se pojaviti pregled." action={<Link to="/progress/new" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-forest-900 px-5 text-sm font-bold text-white"><Plus size={18} /> Dodaj napredak</Link>} />}
      </section>
    </div>
  )
}
