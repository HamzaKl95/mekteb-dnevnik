import { CalendarDays, Edit3, GraduationCap, MessageCircle, Phone, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { ProgressCard } from '../components/ProgressCard'
import { StatusBadge } from '../components/StatusBadge'
import { useData } from '../contexts/DataContext'
import { formatDate, initials } from '../lib/utils'

export function ChildProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { children, progress, deleteChild, deleteProgress } = useData()
  const child = children.find((item) => item.id === id)
  const entries = progress.filter((entry) => entry.child_id === id).sort((a, b) => b.datum.localeCompare(a.datum))
  const [actionError, setActionError] = useState('')
  const [deleting, setDeleting] = useState(false)

  if (!child) {
    return <EmptyState icon={GraduationCap} title="Dijete nije pronađeno" description="Zapis je možda obrisan ili nije dostupan." action={<Button onClick={() => navigate('/children')}>Nazad na listu</Button>} />
  }
  const childId = child.id
  const childName = child.ime_prezime

  async function handleDelete() {
    if (!window.confirm(`Obrisati dijete ${childName} i sve povezane zapise?`)) return
    setDeleting(true)
    setActionError('')
    try {
      await deleteChild(childId)
      navigate('/children')
    } catch (caughtError) {
      setActionError(caughtError instanceof Error ? caughtError.message : 'Dijete nije obrisano.')
      setDeleting(false)
    }
  }

  async function handleDeleteProgress(entryId: string) {
    if (!window.confirm('Obrisati ovaj unos napretka?')) return
    setActionError('')
    try {
      await deleteProgress(entryId)
    } catch (caughtError) {
      setActionError(caughtError instanceof Error ? caughtError.message : 'Unos nije obrisan.')
    }
  }

  const phoneHref = `tel:${child.kontakt_roditelja.replace(/[^+\d]/g, '')}`

  return (
    <div>
      <PageHeader
        title="Profil djeteta"
        back
        action={<Link to={`/children/${child.id}/edit`} className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-forest-800 shadow-sm" aria-label="Uredi"><Edit3 size={19} /></Link>}
      />

      {actionError && <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</div>}

      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-r from-forest-900 to-forest-700" />
        <div className="relative pt-7 text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl border-4 border-white bg-forest-100 text-2xl font-bold text-forest-800 shadow-md">
            {initials(child.ime_prezime)}
          </div>
          <h1 className="mt-4 text-2xl font-bold text-forest-950">{child.ime_prezime}</h1>
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="text-sm font-medium text-slate-500">{child.grupa}</span>
            <StatusBadge status={child.status} />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-slate-50 p-3">
            <p className="flex items-center gap-1.5 text-xs text-slate-400"><CalendarDays size={14} /> Upis</p>
            <p className="mt-1.5 text-sm font-semibold text-slate-700">{formatDate(child.datum_upisa)}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3">
            <p className="flex items-center gap-1.5 text-xs text-slate-400"><GraduationCap size={14} /> Unosa</p>
            <p className="mt-1.5 text-sm font-semibold text-slate-700">{entries.length} napretka</p>
          </div>
        </div>

        {child.kontakt_roditelja && (
          <a href={phoneHref} className="mt-3 flex min-h-12 items-center justify-between rounded-2xl bg-forest-50 px-4 text-sm font-semibold text-forest-800">
            <span className="flex items-center gap-2"><Phone size={17} /> {child.kontakt_roditelja}</span>
            <MessageCircle size={17} />
          </a>
        )}

        {child.opsta_napomena && (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Opšta napomena</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">{child.opsta_napomena}</p>
          </div>
        )}
      </Card>

      <Link to={`/children/${child.id}/progress/new`} className="mt-4 flex min-h-16 items-center justify-center gap-2 rounded-3xl bg-forest-900 px-5 font-semibold text-white shadow-lg shadow-forest-900/15 active:scale-[0.99]">
        <Plus size={21} /> Dodaj novi napredak
      </Link>

      <section className="mt-7">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-forest-950">Historija napretka</h2>
            <p className="text-xs text-slate-500">Najnoviji unosi su prikazani prvi</p>
          </div>
        </div>
        <div className="space-y-3">
          {entries.map((entry) => <ProgressCard key={entry.id} entry={entry} onDelete={() => void handleDeleteProgress(entry.id)} />)}
        </div>
        {!entries.length && <EmptyState icon={GraduationCap} title="Još nema unosa" description="Dodajte prvi napredak za ovo dijete." />}
      </section>

      <Button type="button" variant="danger" loading={deleting} onClick={() => void handleDelete()} className="mx-auto mt-8">
        <Trash2 size={17} /> Obriši dijete
      </Button>
    </div>
  )
}
