import { BookOpenCheck, ChevronRight, ClipboardCheck, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../components/Card'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { useData } from '../contexts/DataContext'
import { formatDate } from '../lib/utils'

export function LessonsPage() {
  const { lessons, attendance } = useData()

  return (
    <div>
      <PageHeader
        title="Časovi"
        subtitle={`${lessons.length} evidentirano`}
        action={<Link to="/lessons/new" className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-900 text-white shadow-lg shadow-forest-900/15" aria-label="Novi čas"><Plus size={22} /></Link>}
      />

      <div className="space-y-3">
        {lessons.map((lesson) => {
          const entries = attendance.filter((entry) => entry.lesson_id === lesson.id)
          const present = entries.filter((entry) => entry.status === 'prisutan' || entry.status === 'kasnio').length
          return (
            <Link to={`/lessons/${lesson.id}`} key={lesson.id} className="block active:scale-[0.99]">
              <Card className="p-0 overflow-hidden">
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest-50 text-forest-700"><BookOpenCheck size={21} /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-gold-50 px-2.5 py-1 text-xs font-bold text-gold-600">{lesson.grupa}</span>
                        <span className="text-xs text-slate-400">{formatDate(lesson.datum)}</span>
                      </div>
                      <h3 className="mt-3 font-semibold leading-snug text-slate-900">{lesson.tema_casa}</h3>
                      {lesson.domaci_zadatak && <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-500">{lesson.domaci_zadatak}</p>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-xs font-semibold text-slate-500">
                  <span className="flex items-center gap-1.5"><ClipboardCheck size={15} /> {entries.length ? `${present}/${entries.length} prisutno` : 'Prisustvo nije uneseno'}</span>
                  <ChevronRight size={17} className="text-slate-300" />
                </div>
              </Card>
            </Link>
          )
        })}
      </div>

      {!lessons.length && <EmptyState icon={BookOpenCheck} title="Nema evidentiranih časova" description="Dodajte čas, temu i domaći zadatak, a zatim unesite prisustvo." />}
    </div>
  )
}
