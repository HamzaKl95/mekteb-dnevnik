import { Plus, Search, Users } from 'lucide-react'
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

  return (
    <div>
      <PageHeader
        title="Djeca"
        subtitle={`${children.length} ukupno`}
        action={<Link to="/children/new" className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-900 text-white shadow-lg shadow-forest-900/15" aria-label="Dodaj dijete"><Plus size={22} /></Link>}
      />

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
        <input value={search} onChange={(event) => setSearch(event.target.value)} className="field pl-12" placeholder="Pretraži po imenu..." />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <select value={group} onChange={(event) => setGroup(event.target.value)} className="field text-sm">
          <option value="sve">Sve grupe</option>
          {groups.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select value={status} onChange={(event) => setStatus(event.target.value as ChildStatus | 'svi')} className="field text-sm">
          <option value="svi">Svi statusi</option>
          <option value="aktivan">Aktivan</option>
          <option value="pauzira">Pauzira</option>
          <option value="neaktivan">Neaktivan</option>
        </select>
      </div>

      <div className="mt-5 space-y-3">
        {filtered.map((child) => <ChildCard key={child.id} child={child} />)}
      </div>

      {!filtered.length && (
        <div className="mt-6">
          <EmptyState icon={Users} title="Nema pronađene djece" description={children.length ? 'Promijenite pojam pretrage ili odabrane filtere.' : 'Dodajte prvo dijete i počnite voditi evidenciju.'} />
        </div>
      )}
    </div>
  )
}
