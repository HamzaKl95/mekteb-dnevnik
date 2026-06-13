import { ListFilter, Plus, Search, Users, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChildCard } from '../components/ChildCard'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { useData } from '../contexts/DataContext'
import type { ChildStatus } from '../types'

export function ChildrenPage() {
  const { children } = useData()
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState('sve')
  const [status, setStatus] = useState<ChildStatus | 'svi'>('svi')
  const groups = [...new Set(children.map((child) => child.grupa))].filter(Boolean).sort()

  const filtered = useMemo(() => children.filter((child) => {
    const matchesSearch = child.ime_prezime.toLocaleLowerCase('bs').includes(search.toLocaleLowerCase('bs'))
    const matchesGroup = group === 'sve' || child.grupa === group
    const matchesStatus = status === 'svi' || child.status === status
    return matchesSearch && matchesGroup && matchesStatus
  }), [children, group, search, status])

  const filtersActive = Boolean(search) || group !== 'sve' || status !== 'svi'
  const clearFilters = () => {
    setSearch('')
    setGroup('sve')
    setStatus('svi')
  }

  return (
    <div>
      <PageHeader
        title="Djeca"
        subtitle={`${children.length} ukupno • ${children.filter((child) => child.status === 'aktivan').length} aktivno`}
        action={<Link to="/children/new" className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-900 text-white shadow-lg shadow-forest-900/15" aria-label="Dodaj dijete"><Plus size={22} /></Link>}
      />

      <div className="rounded-[1.75rem] border border-slate-100 bg-white p-3 shadow-card">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} className="field border-0 bg-slate-50 pl-12 pr-11 focus:bg-white" placeholder="Pretraži po imenu..." aria-label="Pretraži djecu" />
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
          <select value={status} onChange={(event) => setStatus(event.target.value as ChildStatus | 'svi')} className="field min-h-12 text-sm" aria-label="Filter po statusu">
            <option value="svi">Svi statusi</option>
            <option value="aktivan">Aktivan</option>
            <option value="pauzira">Pauzira</option>
            <option value="neaktivan">Neaktivan</option>
          </select>
        </div>
      </div>

      <div className="mb-3 mt-5 flex items-center justify-between px-1">
        <p className="text-xs font-semibold text-slate-500">Prikazano {filtered.length} od {children.length}</p>
        {filtersActive && <button type="button" onClick={clearFilters} className="min-h-10 px-2 text-xs font-bold text-forest-700">Poništi filtere</button>}
      </div>

      <div className="space-y-3">
        {filtered.map((child) => <ChildCard key={child.id} child={child} />)}
      </div>

      {!filtered.length && (
        <div className="mt-3">
          <EmptyState icon={Users} title="Nema pronađene djece" description={children.length ? 'Promijenite pojam pretrage ili odabrane filtere.' : 'Dodajte prvo dijete i počnite voditi evidenciju.'} action={children.length ? <button type="button" onClick={clearFilters} className="min-h-12 rounded-2xl bg-forest-900 px-5 text-sm font-bold text-white">Poništi filtere</button> : <Link to="/children/new" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-forest-900 px-5 text-sm font-bold text-white"><Plus size={18} /> Dodaj dijete</Link>} />
        </div>
      )}
    </div>
  )
}
