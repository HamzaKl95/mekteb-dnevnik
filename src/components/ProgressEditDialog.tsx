import { Save, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type { ProgressArea, ProgressEntry, ProgressInput } from '../types'
import { Button } from './Button'
import { FormField } from './FormField'

const areas: ProgressArea[] = ['Sufara', 'Sure', 'Dove', 'Namaz', 'Ilmihal', 'Ahlak', 'Ostalo']

function toInput(entry: ProgressEntry): ProgressInput {
  return {
    child_id: entry.child_id,
    datum: entry.datum,
    oblast: entry.oblast,
    trenutno_gradivo: entry.trenutno_gradivo,
    sta_je_preslo: entry.sta_je_preslo,
    sljedece_za_nauciti: entry.sljedece_za_nauciti,
    ocjena_napomena: entry.ocjena_napomena,
    posebna_napomena: entry.posebna_napomena
  }
}

interface ProgressEditDialogProps {
  entry: ProgressEntry | null
  saving: boolean
  error: string
  onSave: (input: ProgressInput) => Promise<void>
  onClose: () => void
}

export function ProgressEditDialog({ entry, saving, error, onSave, onClose }: ProgressEditDialogProps) {
  const [form, setForm] = useState<ProgressInput | null>(entry ? toInput(entry) : null)

  useEffect(() => {
    setForm(entry ? toInput(entry) : null)
  }, [entry])

  useEffect(() => {
    if (!entry) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [entry, onClose, saving])

  if (!entry || !form) return null

  function update<K extends keyof ProgressInput>(key: K, value: ProgressInput[K]) {
    setForm((current) => current ? { ...current, [key]: value } : current)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!form) return
    await onSave(form)
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-forest-950/50 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="progress-edit-title">
      <button type="button" className="absolute inset-0 cursor-default" onClick={saving ? undefined : onClose} aria-label="Zatvori uređivanje" />
      <form onSubmit={submit} className="safe-bottom relative max-h-[94dvh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] bg-[#F7F6F1] shadow-2xl sm:rounded-[2rem]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200/80 bg-[#F7F6F1]/95 px-5 py-4 backdrop-blur-xl">
          <div>
            <h2 id="progress-edit-title" className="text-xl font-bold text-forest-950">Uredi napredak</h2>
            <p className="mt-0.5 text-xs text-slate-500">Izmijenite podatke postojećeg unosa</p>
          </div>
          <button type="button" onClick={onClose} disabled={saving} className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-slate-500 shadow-sm disabled:opacity-50" aria-label="Zatvori"><X size={19} /></button>
        </div>

        <div className="space-y-5 p-5">
          {error && <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Datum" htmlFor="edit-progress-date">
              <input id="edit-progress-date" type="date" className="field" value={form.datum} onChange={(event) => update('datum', event.target.value)} required />
            </FormField>
            <FormField label="Oblast" htmlFor="edit-progress-area">
              <select id="edit-progress-area" className="field" value={form.oblast} onChange={(event) => update('oblast', event.target.value as ProgressArea)}>
                {areas.map((area) => <option key={area} value={area}>{area}</option>)}
              </select>
            </FormField>
          </div>
          <FormField label="Trenutno gradivo" htmlFor="edit-progress-current">
            <input id="edit-progress-current" className="field" value={form.trenutno_gradivo} onChange={(event) => update('trenutno_gradivo', event.target.value)} required />
          </FormField>
          <FormField label="Šta je prešlo" htmlFor="edit-progress-passed">
            <textarea id="edit-progress-passed" className="textarea-field" value={form.sta_je_preslo} onChange={(event) => update('sta_je_preslo', event.target.value)} />
          </FormField>
          <FormField label="Sljedeće za naučiti" htmlFor="edit-progress-next">
            <textarea id="edit-progress-next" className="textarea-field" value={form.sljedece_za_nauciti} onChange={(event) => update('sljedece_za_nauciti', event.target.value)} />
          </FormField>
          <FormField label="Ocjena / napomena" htmlFor="edit-progress-note">
            <textarea id="edit-progress-note" className="textarea-field" value={form.ocjena_napomena} onChange={(event) => update('ocjena_napomena', event.target.value)} />
          </FormField>
          <FormField label="Posebna napomena" htmlFor="edit-progress-special">
            <textarea id="edit-progress-special" className="textarea-field" value={form.posebna_napomena} onChange={(event) => update('posebna_napomena', event.target.value)} />
          </FormField>
        </div>

        <div className="sticky bottom-0 grid grid-cols-2 gap-3 border-t border-slate-200/80 bg-[#F7F6F1]/95 px-5 py-4 backdrop-blur-xl">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>Odustani</Button>
          <Button type="submit" loading={saving}><Save size={18} /> Sačuvaj</Button>
        </div>
      </form>
    </div>
  )
}
