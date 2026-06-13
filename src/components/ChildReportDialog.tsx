import { FileDown, X } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { ChildReportOptions } from '../lib/childReportPdf'
import { todayIso } from '../lib/utils'
import type { Attendance, Child, Lesson, ProgressEntry } from '../types'
import { Button } from './Button'
import { FormField } from './FormField'

interface ChildReportDialogProps {
  open: boolean
  child: Child
  progress: ProgressEntry[]
  lessons: Lesson[]
  attendance: Attendance[]
  onClose: () => void
  onGenerated: () => void
}

function initialOptions(progress: ProgressEntry[]): ChildReportOptions {
  const dates = progress.map((entry) => entry.datum).sort()
  return {
    from: dates[0] ?? todayIso(),
    to: todayIso(),
    includeBasic: true,
    includeHistory: true,
    includeAttendance: true,
    includeGeneralNotes: true,
    parentMessage: ''
  }
}

export function ChildReportDialog({ open, child, progress, lessons, attendance, onClose, onGenerated }: ChildReportDialogProps) {
  const childProgress = useMemo(() => progress.filter((entry) => entry.child_id === child.id), [child.id, progress])
  const [options, setOptions] = useState<ChildReportOptions>(() => initialOptions(childProgress))
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setOptions(initialOptions(childProgress))
    setError('')
  }, [childProgress, open])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !generating) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [generating, onClose, open])

  if (!open) return null

  function update<K extends keyof ChildReportOptions>(key: K, value: ChildReportOptions[K]) {
    setOptions((current) => ({ ...current, [key]: value }))
  }

  async function generate(event: FormEvent) {
    event.preventDefault()
    setError('')
    if (options.from > options.to) {
      setError('Početni datum ne može biti poslije završnog datuma.')
      return
    }
    setGenerating(true)
    try {
      const { downloadChildReport } = await import('../lib/childReportPdf')
      await downloadChildReport({ child, progress, lessons, attendance, options })
      onGenerated()
      onClose()
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'PDF izvještaj nije moguće generisati.')
    } finally {
      setGenerating(false)
    }
  }

  const toggles: Array<{ key: keyof Pick<ChildReportOptions, 'includeBasic' | 'includeHistory' | 'includeAttendance' | 'includeGeneralNotes'>; label: string }> = [
    { key: 'includeBasic', label: 'Uključi osnovne podatke djeteta' },
    { key: 'includeHistory', label: 'Uključi historiju napretka' },
    { key: 'includeAttendance', label: 'Uključi prisustvo' },
    { key: 'includeGeneralNotes', label: 'Uključi opšte napomene' }
  ]

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-forest-950/50 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="report-dialog-title">
      <button type="button" className="absolute inset-0 cursor-default" onClick={generating ? undefined : onClose} aria-label="Zatvori izvještaj" />
      <form onSubmit={generate} className="safe-bottom relative max-h-[94dvh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] bg-[#F7F6F1] shadow-2xl sm:rounded-[2rem]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200/80 bg-[#F7F6F1]/95 px-5 py-4 backdrop-blur-xl">
          <div><h2 id="report-dialog-title" className="text-xl font-bold text-forest-950">PDF izvještaj</h2><p className="mt-0.5 text-xs text-slate-500">Podesite sadržaj izvještaja za roditelje</p></div>
          <button type="button" onClick={onClose} disabled={generating} className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-slate-500 shadow-sm disabled:opacity-50" aria-label="Zatvori"><X size={19} /></button>
        </div>

        <div className="space-y-5 p-5">
          {error && <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Period od" htmlFor="report-from"><input id="report-from" type="date" className="field" value={options.from} onChange={(event) => update('from', event.target.value)} required /></FormField>
            <FormField label="Period do" htmlFor="report-to"><input id="report-to" type="date" className="field" value={options.to} onChange={(event) => update('to', event.target.value)} required /></FormField>
          </div>
          <div className="space-y-2">
            {toggles.map(({ key, label }) => (
              <label key={key} className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-2xl bg-white px-4 shadow-sm">
                <span className="text-sm font-semibold text-slate-700">{label}</span>
                <input type="checkbox" className="h-5 w-5 accent-forest-800" checked={options[key]} onChange={(event) => update(key, event.target.checked)} />
              </label>
            ))}
          </div>
          <FormField label="Dodatna poruka roditelju" htmlFor="report-message">
            <textarea id="report-message" className="textarea-field min-h-28" placeholder="Opcionalna poruka koja će biti prikazana na kraju izvještaja" value={options.parentMessage} onChange={(event) => update('parentMessage', event.target.value)} />
          </FormField>
        </div>

        <div className="sticky bottom-0 grid grid-cols-2 gap-3 border-t border-slate-200/80 bg-[#F7F6F1]/95 px-5 py-4 backdrop-blur-xl">
          <Button type="button" variant="secondary" onClick={onClose} disabled={generating}>Odustani</Button>
          <Button type="submit" loading={generating}><FileDown size={18} /> Izvezi PDF</Button>
        </div>
      </form>
    </div>
  )
}
