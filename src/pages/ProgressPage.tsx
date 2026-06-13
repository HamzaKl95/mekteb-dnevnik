import { GraduationCap, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { ProgressCard } from '../components/ProgressCard'
import { useData } from '../contexts/DataContext'
import type { ProgressArea } from '../types'

const areas: Array<ProgressArea | 'Sve oblasti'> = ['Sve oblasti', 'Sufara', 'Sure', 'Dove', 'Namaz', 'Ilmihal', 'Ahlak', 'Ostalo']

export function ProgressPage() {
  const { progress, children } = useData()
  const [search, setSearch] = useState('')
  const [area, setArea] = useState<ProgressArea | 'Sve oblasti'>('Sve oblasti')

  const filtered = useMemo(() => progress.filter((entry) => {
    const childName = children.find((child) => child.id === entry.child_id)?.ime_prezime ?? ''
    const query = search.toLocaleLowerCase('bs')
    return (area === 'Sve oblasti' || entry.oblast === area) &&
      (childName.toLocaleLowerCase('bs').includes(query) || entry.trenutno_gradivo.toLocaleLowerCase('bs').includes(query))
  }), [area, children, progress, search])

  return (
    <div>
      <PageHeader
        title="Gradivo"
        subtitle="Napredak kroz sve oblasti"
        action={<Link to="/progress/new" className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-900 text-white shadow-lg shadow-forest-900/15" aria-label="Novi unos"><Plus size={22} /></Link>}
      />

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
        <input className="field pl-12" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Dijete ili gradivo..." />
      </div>

      <div className="-mx-4 mt-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex w-max gap-2">
          {areas.map((item) => (
            <button type="button" key={item} onClick={() => setArea(item)} className={`min-h-10 rounded-full px-4 text-xs font-semibold transition ${area === item ? 'bg-forest-900 text-white' : 'border border-slate-200 bg-white text-slate-500'}`}>
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {filtered.map((entry) => (
          <Link to={`/children/${entry.child_id}`} key={entry.id} className="block active:scale-[0.99]">
            <ProgressCard entry={entry} childName={children.find((child) => child.id === entry.child_id)?.ime_prezime} compact />
          </Link>
        ))}
      </div>

      {!filtered.length && <EmptyState icon={GraduationCap} title="Nema unosa gradiva" description={progress.length ? 'Promijenite pretragu ili odabranu oblast.' : 'Dodajte prvi unos napretka za neko dijete.'} />}
    </div>
  )
}
