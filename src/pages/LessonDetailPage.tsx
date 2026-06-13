import { Check, ClipboardCheck, Edit3, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { useData } from '../contexts/DataContext'
import { useToast } from '../contexts/ToastContext'
import { cn, formatDate, initials } from '../lib/utils'
import type { AttendanceInput, AttendanceStatus } from '../types'

const statuses: AttendanceStatus[] = ['prisutan', 'odsutan', 'kasnio', 'opravdano']
const statusLabels: Record<AttendanceStatus, string> = { prisutan: 'Prisutan', odsutan: 'Odsutan', kasnio: 'Kasnio', opravdano: 'Opravdano' }
const statusActiveStyles: Record<AttendanceStatus, string> = {
  prisutan: 'border-emerald-600 bg-emerald-600 text-white',
  odsutan: 'border-red-600 bg-red-600 text-white',
  kasnio: 'border-amber-500 bg-amber-500 text-white',
  opravdano: 'border-blue-600 bg-blue-600 text-white'
}

export function LessonDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { lessons, children, attendance, saveAttendance, deleteLesson } = useData()
  const lesson = lessons.find((item) => item.id === id)
  const lessonAttendance = useMemo(() => attendance.filter((entry) => entry.lesson_id === id), [attendance, id])
  const lessonChildren = useMemo(() => children.filter((child) => child.grupa === lesson?.grupa && child.status !== 'neaktivan'), [children, lesson?.grupa])
  const [records, setRecords] = useState<Record<string, { status: AttendanceStatus; napomena: string }>>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [actionError, setActionError] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const initial: Record<string, { status: AttendanceStatus; napomena: string }> = {}
    lessonChildren.forEach((child) => {
      const existing = attendance.find((entry) => entry.lesson_id === id && entry.child_id === child.id)
      initial[child.id] = { status: existing?.status ?? 'prisutan', napomena: existing?.napomena ?? '' }
    })
    setRecords(initial)
  }, [attendance, id, lessonChildren])

  if (!lesson) return <EmptyState icon={ClipboardCheck} title="Čas nije pronađen" description="Zapis je možda obrisan ili nije dostupan." />
  const lessonId = lesson.id

  function updateRecord(childId: string, key: 'status' | 'napomena', value: string) {
    setSaved(false)
    setActionError('')
    setRecords((current) => ({ ...current, [childId]: { ...current[childId], [key]: value } }))
  }

  async function handleSave() {
    setSaving(true)
    setActionError('')
    const entries: AttendanceInput[] = lessonChildren.map((child) => ({ lesson_id: lessonId, child_id: child.id, status: records[child.id]?.status ?? 'prisutan', napomena: records[child.id]?.napomena ?? '' }))
    try {
      await saveAttendance(lessonId, entries)
      setSaved(true)
      showToast('Prisustvo je uspješno sačuvano.')
    } catch (caughtError) {
      setActionError(caughtError instanceof Error ? caughtError.message : 'Prisustvo nije sačuvano.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    setActionError('')
    try {
      await deleteLesson(lessonId)
      showToast('Čas i povezano prisustvo su obrisani.')
      navigate('/lessons')
    } catch (caughtError) {
      setActionError(caughtError instanceof Error ? caughtError.message : 'Čas nije obrisan.')
      setDeleteOpen(false)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <PageHeader title="Detalji časa" back action={<Link to={`/lessons/${lesson.id}/edit`} className="icon-button" aria-label="Uredi čas"><Edit3 size={19} /></Link>} />

      <Card className="relative overflow-hidden bg-forest-900 p-5 text-white">
        <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full border border-gold-300/15" />
        <div className="relative flex items-center justify-between text-xs"><span className="rounded-full bg-white/10 px-3 py-1.5 font-bold text-gold-300">{lesson.grupa}</span><span className="text-forest-100">{formatDate(lesson.datum)}</span></div>
        <h1 className="relative mt-5 text-2xl font-bold leading-snug">{lesson.tema_casa}</h1>
        {lesson.domaci_zadatak && <div className="relative mt-5 rounded-2xl bg-white/10 p-4"><p className="text-xs font-bold uppercase tracking-wider text-gold-300">Domaći zadatak</p><p className="mt-2 text-sm leading-6 text-forest-50">{lesson.domaci_zadatak}</p></div>}
        {lesson.opsta_napomena && <p className="relative mt-4 text-sm leading-6 text-forest-100">{lesson.opsta_napomena}</p>}
      </Card>

      <section className="mt-7">
        <div className="section-label"><div><h2 className="section-title">Prisustvo</h2><p className="mt-0.5 text-sm text-slate-500">{lessonChildren.length} djece u grupi</p></div>{lessonAttendance.length > 0 && <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">Evidentirano</span>}</div>

        <div className="space-y-3">
          {lessonChildren.map((child) => (
            <Card key={child.id} className="p-4">
              <div className="flex items-center gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest-100 text-sm font-bold text-forest-800">{initials(child.ime_prezime)}</div><p className="min-w-0 flex-1 truncate font-bold text-slate-900">{child.ime_prezime}</p></div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {statuses.map((status) => {
                  const active = records[child.id]?.status === status
                  return <button type="button" key={status} onClick={() => updateRecord(child.id, 'status', status)} className={cn('flex min-h-12 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-bold transition', active ? statusActiveStyles[status] : 'border-slate-200 bg-white text-slate-500')}>
                    {active && <Check size={14} />} {statusLabels[status]}
                  </button>
                })}
              </div>
              <input className="field mt-3 min-h-12 text-sm" value={records[child.id]?.napomena ?? ''} onChange={(event) => updateRecord(child.id, 'napomena', event.target.value)} placeholder="Napomena (opcionalno)" />
            </Card>
          ))}
        </div>

        {actionError && <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</div>}
        {!lessonChildren.length && <EmptyState icon={ClipboardCheck} title="Nema djece u ovoj grupi" description="Provjerite naziv grupe na času ili dodajte dijete u istu grupu." />}

        {(lessonChildren.length > 0 || lessonAttendance.length > 0) && <div className="sticky bottom-24 z-20 -mx-4 mt-4 border-t border-slate-200/70 bg-[#F7F6F1]/95 px-4 pb-2 pt-3 backdrop-blur-xl"><Button fullWidth loading={saving} onClick={() => void handleSave()}>{saved ? <><Check size={18} /> Prisustvo sačuvano</> : lessonChildren.length ? 'Sačuvaj prisustvo' : 'Ukloni staro prisustvo'}</Button></div>}
      </section>

      <button type="button" onClick={() => setDeleteOpen(true)} className="mx-auto mt-8 flex min-h-12 items-center gap-2 rounded-2xl px-4 text-sm font-bold text-red-600 hover:bg-red-50"><Trash2 size={17} /> Obriši čas</button>
      <ConfirmDialog open={deleteOpen} title="Obrisati čas?" description="Čas i svi povezani zapisi prisustva biće trajno obrisani." loading={deleting} onClose={() => setDeleteOpen(false)} onConfirm={() => void handleDelete()} />
    </div>
  )
}
