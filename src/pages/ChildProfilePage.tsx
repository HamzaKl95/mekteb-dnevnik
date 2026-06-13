import { CalendarDays, Edit3, FileDown, GraduationCap, MessageCircle, Phone, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { ChildReportDialog } from '../components/ChildReportDialog'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { ProgressCard } from '../components/ProgressCard'
import { ProgressEditDialog } from '../components/ProgressEditDialog'
import { StatusBadge } from '../components/StatusBadge'
import { useData } from '../contexts/DataContext'
import { useToast } from '../contexts/ToastContext'
import { formatDate, initials } from '../lib/utils'
import type { ProgressEntry, ProgressInput } from '../types'

type DeleteTarget = { type: 'child' } | { type: 'progress'; id: string } | null

export function ChildProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { children, progress, lessons, attendance, deleteChild, deleteProgress, updateProgress } = useData()
  const child = children.find((item) => item.id === id)
  const entries = progress.filter((entry) => entry.child_id === id).sort((a, b) => b.datum.localeCompare(a.datum))
  const [actionError, setActionError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null)
  const [editingEntry, setEditingEntry] = useState<ProgressEntry | null>(null)
  const [savingEdit, setSavingEdit] = useState(false)
  const [editError, setEditError] = useState('')
  const [reportOpen, setReportOpen] = useState(false)

  if (!child) {
    return <EmptyState icon={GraduationCap} title="Dijete nije pronađeno" description="Zapis je možda obrisan ili nije dostupan." action={<Button onClick={() => navigate('/children')}>Nazad na listu</Button>} />
  }
  const childId = child.id
  const latestEntry = entries[0]
  const olderEntries = entries.slice(1)

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    setActionError('')
    try {
      if (deleteTarget.type === 'child') {
        await deleteChild(childId)
        showToast('Dijete i povezani zapisi su obrisani.')
        navigate('/children')
        return
      }
      await deleteProgress(deleteTarget.id)
      showToast('Unos napretka je obrisan.')
      setDeleteTarget(null)
    } catch (caughtError) {
      setActionError(caughtError instanceof Error ? caughtError.message : 'Brisanje nije uspjelo.')
    } finally {
      setDeleting(false)
    }
  }

  async function saveProgress(input: ProgressInput) {
    if (!editingEntry) return
    setSavingEdit(true)
    setEditError('')
    try {
      await updateProgress(editingEntry.id, input)
      showToast('Napredak je uspješno ažuriran')
      setEditingEntry(null)
    } catch (caughtError) {
      setEditError(caughtError instanceof Error ? caughtError.message : 'Ažuriranje napretka nije uspjelo.')
    } finally {
      setSavingEdit(false)
    }
  }

  const phoneHref = `tel:${child.kontakt_roditelja.replace(/[^+\d]/g, '')}`

  return (
    <div>
      <PageHeader title="Profil djeteta" back />

      {actionError && <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</div>}

      <Card className="relative overflow-hidden p-0">
        <div className="relative overflow-hidden bg-gradient-to-br from-forest-950 to-forest-700 px-5 pb-16 pt-5 text-white">
          <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full border border-gold-300/15" />
          <div className="flex items-start justify-between gap-3">
            <StatusBadge status={child.status} className="bg-white/10 text-white ring-white/20" />
            <div className="flex gap-2">
              <Link to={`/children/${child.id}/edit`} className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-white" aria-label="Uredi dijete"><Edit3 size={18} /></Link>
              <button type="button" onClick={() => setDeleteTarget({ type: 'child' })} className="grid h-11 w-11 place-items-center rounded-2xl bg-red-500/15 text-red-100" aria-label="Obriši dijete"><Trash2 size={18} /></button>
            </div>
          </div>
        </div>
        <div className="relative px-5 pb-5">
          <div className="-mt-11 grid h-[5.5rem] w-[5.5rem] place-items-center rounded-[1.75rem] border-4 border-white bg-forest-100 text-2xl font-bold text-forest-800 shadow-md">
            <span className="grid h-20 w-20 place-items-center">{initials(child.ime_prezime)}</span>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-forest-950">{child.ime_prezime}</h1>
          <p className="mt-1 text-sm font-semibold text-forest-700">{child.grupa}</p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <p className="flex items-center gap-1.5 text-xs text-slate-400"><CalendarDays size={14} /> Datum upisa</p>
              <p className="mt-1.5 text-sm font-bold text-slate-700">{formatDate(child.datum_upisa)}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <p className="flex items-center gap-1.5 text-xs text-slate-400"><GraduationCap size={14} /> Evidencija</p>
              <p className="mt-1.5 text-sm font-bold text-slate-700">{entries.length} unosa</p>
            </div>
          </div>

          {child.kontakt_roditelja && <a href={phoneHref} className="mt-3 flex min-h-14 items-center justify-between rounded-2xl bg-forest-50 px-4 text-sm font-bold text-forest-800"><span className="flex items-center gap-2"><Phone size={17} /> {child.kontakt_roditelja}</span><MessageCircle size={17} /></a>}

          {child.opsta_napomena && <div className="mt-4 border-t border-slate-100 pt-4"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Opšta napomena</p><p className="mt-2 text-sm leading-6 text-slate-600">{child.opsta_napomena}</p></div>}
        </div>
      </Card>

      <Link to={`/children/${child.id}/progress/new`} className="mt-4 flex min-h-16 items-center justify-center gap-2 rounded-[1.5rem] bg-forest-900 px-5 font-bold text-white shadow-lg shadow-forest-900/15 transition active:scale-[0.99]">
        <Plus size={21} /> Dodaj napredak
      </Link>
      <button type="button" onClick={() => setReportOpen(true)} className="mt-3 flex min-h-14 w-full items-center justify-center gap-2 rounded-[1.5rem] border border-gold-200 bg-gold-50 px-5 text-sm font-bold text-gold-700 transition active:scale-[0.99]">
        <FileDown size={19} /> Izvezi PDF izvještaj
      </button>

      <section className="mt-7">
        <div className="section-label"><div><h2 className="section-title">Zadnji napredak</h2><p className="mt-0.5 text-xs text-slate-500">Najnovija zabilježena aktivnost</p></div><Sparkles className="text-gold-500" size={20} /></div>
        {latestEntry ? <div className="rounded-[2rem] bg-gradient-to-br from-gold-50 to-white p-1 shadow-card"><ProgressCard entry={latestEntry} onEdit={() => { setEditError(''); setEditingEntry(latestEntry) }} onDelete={() => setDeleteTarget({ type: 'progress', id: latestEntry.id })} /></div> : <EmptyState icon={GraduationCap} title="Još nema napretka" description="Dodajte prvi napredak za ovo dijete." />}
      </section>

      {olderEntries.length > 0 && (
        <section className="mt-7">
          <div className="section-label"><div><h2 className="section-title">Historija napretka</h2><p className="mt-0.5 text-xs text-slate-500">Od najnovijeg prema starijim unosima</p></div></div>
          <div className="relative ml-3 border-l-2 border-forest-100 pl-5">
            <div className="space-y-4">
              {olderEntries.map((entry) => (
                <div key={entry.id} className="relative">
                  <span className="absolute -left-[1.65rem] top-6 h-3 w-3 rounded-full border-2 border-[#F7F6F1] bg-gold-400 ring-2 ring-forest-100" />
                  <ProgressCard entry={entry} onEdit={() => { setEditError(''); setEditingEntry(entry) }} onDelete={() => setDeleteTarget({ type: 'progress', id: entry.id })} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="mt-8 grid grid-cols-2 gap-3">
        <Link to={`/children/${child.id}/edit`} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-forest-200 bg-white text-sm font-bold text-forest-800"><Edit3 size={17} /> Uredi dijete</Link>
        <button type="button" onClick={() => setDeleteTarget({ type: 'child' })} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-red-100 bg-red-50 text-sm font-bold text-red-700"><Trash2 size={17} /> Obriši dijete</button>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.type === 'child' ? 'Obrisati dijete?' : 'Obrisati unos napretka?'}
        description={deleteTarget?.type === 'child' ? `Biće trajno obrisano dijete ${child.ime_prezime} i svi povezani zapisi.` : 'Ovaj unos napretka će biti trajno obrisan.'}
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
      <ProgressEditDialog entry={editingEntry} saving={savingEdit} error={editError} onSave={saveProgress} onClose={() => { setEditingEntry(null); setEditError('') }} />
      <ChildReportDialog open={reportOpen} child={child} progress={progress} lessons={lessons} attendance={attendance} onClose={() => setReportOpen(false)} onGenerated={() => showToast('PDF izvještaj je uspješno generisan.')} />
    </div>
  )
}
