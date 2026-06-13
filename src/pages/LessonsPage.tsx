import { BookOpenCheck, CalendarDays, ChevronRight, ClipboardCheck, ListFilter, Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../components/Card'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { useData } from '../contexts/DataContext'
import { formatDate } from '../lib/utils'

type AttendanceFilter = 'svi' | 'uneseno' | 'nije_uneseno'

export function LessonsPage() {
  const { lessons, attendance } = useData()
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState('sve')
  const [attendanceFilter, setAttendanceFilter] = useState<AttendanceFilter>('svi')
  const groups = [...new Set(lessons.map((lesson) => lesson.grupa))].filter(Boolean).sort()

  const filtered = useMemo(() => lessons.filter((lesson) => {
    const hasAttendance = attendance.some((entry) => entry.lesson_id === lesson.id)
    const query = search.toLocaleLowerCase('bs')
    return (group === 'sve' || lesson.grupa === group) &&
      (attendanceFilter === 'svi' || (attendanceFilter === 'uneseno' ? hasAttendance : !hasAttendance)) &&
      (lesson.tema_casa.toLocaleLowerCase('bs').includes(query) || lesson.grupa.toLocaleLowerCase('bs').includes(query))
  }), [attendance, attendanceFilter, group, lessons, search])

  const filtersActive = Boolean(search) || group !== 'sve' || attendanceFilter !== 'svi'
  const clearFilters = () => {
    setSearch('')
    setGroup('sve')
    setAttendanceFilter('svi')
  }

  return (
    <div>
      <PageHeader title="Časovi" subtitle={`${lessons.length} evidentirano`} action={<Link to="/lessons/new" className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-900 text-white shadow-lg shadow-forest-900/15" aria-label="Novi čas"><Plus size={22} /></Link>} />

      <div className="rounded-[1.75rem] border border-slate-100 bg-white p-3 shadow-card">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
          <input className="field border-0 bg-slate-50 pl-12 pr-11 focus:bg-white" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pretraži temu ili grupu..." aria-label="Pretraži časove" />
          {search && <button type="button" onClick={() => setSearch('')} className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-xl text-slate-400" aria-label="Obriši pretragu"><X size={17} /></button>}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="relative">
            <ListFilter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select value={group} onChange={(event) => setGroup(event.target.value)} className="field min-h-12 pl-9 text-sm" aria-label="Filter po grupi">
              <option value="sve">Sve grupe</option>
              {groups.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <select value={attendanceFilter} onChange={(event) => setAttendanceFilter(event.target.value as AttendanceFilter)} className="field min-h-12 text-sm" aria-label="Filter prisustva">
            <option value="svi">Svo prisustvo</option>
            <option value="uneseno">Uneseno</option>
            <option value="nije_uneseno">Nije uneseno</option>
          </select>
        </div>
      </div>

      <div className="mb-3 mt-5 flex items-center justify-between px-1">
        <p className="text-xs font-semibold text-slate-500">Prikazano {filtered.length} od {lessons.length}</p>
        {filtersActive && <button type="button" onClick={clearFilters} className="min-h-10 px-2 text-xs font-bold text-forest-700">Poništi filtere</button>}
      </div>

      <div className="space-y-3">
        {filtered.map((lesson) => {
          const entries = attendance.filter((entry) => entry.lesson_id === lesson.id)
          const present = entries.filter((entry) => entry.status === 'prisutan' || entry.status === 'kasnio').length
          return (
            <Link to={`/lessons/${lesson.id}`} key={lesson.id} className="block transition active:scale-[0.99]">
              <Card className="overflow-hidden p-0">
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-forest-50 text-forest-700"><BookOpenCheck size={21} /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-gold-50 px-3 py-1 text-xs font-bold text-gold-600">{lesson.grupa}</span>
                        <span className="flex items-center gap-1 text-xs font-medium text-slate-400"><CalendarDays size={13} /> {formatDate(lesson.datum)}</span>
                      </div>
                      <h3 className="mt-3 text-base font-bold leading-snug text-slate-900">{lesson.tema_casa}</h3>
                      {lesson.domaci_zadatak && <p className="mt-1.5 line-clamp-2 text-sm leading-5 text-slate-500">Domaći: {lesson.domaci_zadatak}</p>}
                    </div>
                  </div>
                </div>
                <div className="flex min-h-12 items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-xs font-bold text-slate-500">
                  <span className="flex items-center gap-1.5"><ClipboardCheck size={15} /> {entries.length ? `${present}/${entries.length} prisutno` : 'Prisustvo nije uneseno'}</span>
                  <ChevronRight size={17} className="text-slate-300" />
                </div>
              </Card>
            </Link>
          )
        })}
      </div>

      {!filtered.length && <EmptyState icon={BookOpenCheck} title="Nema pronađenih časova" description={lessons.length ? 'Promijenite pretragu ili odabrane filtere.' : 'Dodajte čas, temu i domaći zadatak, a zatim unesite prisustvo.'} action={filtersActive ? <button type="button" onClick={clearFilters} className="min-h-12 rounded-2xl bg-forest-900 px-5 text-sm font-bold text-white">Poništi filtere</button> : <Link to="/lessons/new" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-forest-900 px-5 text-sm font-bold text-white"><Plus size={18} /> Dodaj čas</Link>} />}
    </div>
  )
}
