import { GraduationCap, ListFilter, Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { ProgressCard } from '../components/ProgressCard'
import { useData } from '../contexts/DataContext'
import type { ChildStatus, ProgressArea } from '../types'

const areas: Array<ProgressArea | 'Sve oblasti'> = ['Sve oblasti', 'Sufara', 'Sure', 'Dove', 'Namaz', 'Ilmihal', 'Ahlak', 'Ostalo']

export function ProgressPage() {
  const { progress, children } = useData()
  const [search, setSearch] = useState('')
  const [area, setArea] = useState<ProgressArea | 'Sve oblasti'>('Sve oblasti')
  const [group, setGroup] = useState('sve')
  const [status, setStatus] = useState<ChildStatus | 'svi'>('svi')
  const groups = [...new Set(children.map((child) => child.grupa))].filter(Boolean).sort()

  const filtered = useMemo(() => progress.filter((entry) => {
    const child = children.find((item) => item.id === entry.child_id)
    const query = search.toLocaleLowerCase('bs')
    return (area === 'Sve oblasti' || entry.oblast === area) &&
      (group === 'sve' || child?.grupa === group) &&
      (status === 'svi' || child?.status === status) &&
      ((child?.ime_prezime ?? '').toLocaleLowerCase('bs').includes(query) || entry.trenutno_gradivo.toLocaleLowerCase('bs').includes(query))
  }), [area, children, group, progress, search, status])

  const filtersActive = Boolean(search) || area !== 'Sve oblasti' || group !== 'sve' || status !== 'svi'
  const clearFilters = () => {
    setSearch('')
    setArea('Sve oblasti')
    setGroup('sve')
    setStatus('svi')
  }

  return (
    <div>
      <PageHeader title="Gradivo" subtitle={`${progress.length} unosa napretka`} action={<Link to="/progress/new" className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-900 text-white shadow-lg shadow-forest-900/15" aria-label="Novi unos"><Plus size={22} /></Link>} />

      <div className="rounded-[1.75rem] border border-slate-100 bg-white p-3 shadow-card">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
          <input className="field border-0 bg-slate-50 pl-12 pr-11 focus:bg-white" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Dijete ili gradivo..." aria-label="Pretraži gradivo" />
          {search && <button type="button" onClick={() => setSearch('')} className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-xl text-slate-400" aria-label="Obriši pretragu"><X size={17} /></button>}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="relative">
            <ListFilter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select value={group} onChange={(event) => setGroup(event.target.value)} className="field min-h-12 pl-9 text-sm" aria-label="Filter po grupi"><option value="sve">Sve grupe</option>{groups.map((item) => <option key={item} value={item}>{item}</option>)}</select>
          </label>
          <select value={status} onChange={(event) => setStatus(event.target.value as ChildStatus | 'svi')} className="field min-h-12 text-sm" aria-label="Filter po statusu"><option value="svi">Svi statusi</option><option value="aktivan">Aktivan</option><option value="pauzira">Pauzira</option><option value="neaktivan">Neaktivan</option></select>
        </div>
      </div>

      <div className="-mx-4 mt-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"><div className="flex w-max gap-2">{areas.map((item) => <button type="button" key={item} onClick={() => setArea(item)} className={`min-h-11 rounded-full px-4 text-xs font-bold transition ${area === item ? 'bg-forest-900 text-white shadow-md shadow-forest-900/10' : 'border border-slate-200 bg-white text-slate-500'}`}>{item}</button>)}</div></div>

      <div className="mb-3 mt-2 flex items-center justify-between px-1"><p className="text-xs font-semibold text-slate-500">Prikazano {filtered.length} od {progress.length}</p>{filtersActive && <button type="button" onClick={clearFilters} className="min-h-10 px-2 text-xs font-bold text-forest-700">Poništi filtere</button>}</div>

      <div className="space-y-3">{filtered.map((entry) => <Link to={`/children/${entry.child_id}`} key={entry.id} className="block transition active:scale-[0.99]"><ProgressCard entry={entry} childName={children.find((child) => child.id === entry.child_id)?.ime_prezime} compact /></Link>)}</div>

      {!filtered.length && <EmptyState icon={GraduationCap} title="Nema unosa gradiva" description={progress.length ? 'Promijenite pretragu ili odabrane filtere.' : 'Dodajte prvi unos napretka za neko dijete.'} action={filtersActive ? <button type="button" onClick={clearFilters} className="min-h-12 rounded-2xl bg-forest-900 px-5 text-sm font-bold text-white">Poništi filtere</button> : <Link to="/progress/new" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-forest-900 px-5 text-sm font-bold text-white"><Plus size={18} /> Dodaj napredak</Link>} />}
    </div>
  )
}
