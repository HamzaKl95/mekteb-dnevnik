import { BookOpenCheck } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { EmptyState } from '../components/EmptyState'
import { FormField } from '../components/FormField'
import { PageHeader } from '../components/PageHeader'
import { useData } from '../contexts/DataContext'
import { useToast } from '../contexts/ToastContext'
import { todayIso } from '../lib/utils'
import type { LessonInput } from '../types'

function createEmptyForm(): LessonInput {
  return { datum: todayIso(), grupa: '', tema_casa: '', domaci_zadatak: '', opsta_napomena: '' }
}

export function LessonFormPage() {
  const { id } = useParams()
  const { children, lessons, addLesson, updateLesson } = useData()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const existing = lessons.find((lesson) => lesson.id === id)
  const [form, setForm] = useState<LessonInput>(createEmptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const groups = [...new Set(children.map((child) => child.grupa))].filter(Boolean).sort()

  useEffect(() => {
    if (existing) {
      const { datum, grupa, tema_casa, domaci_zadatak, opsta_napomena } = existing
      setForm({ datum, grupa, tema_casa, domaci_zadatak, opsta_napomena })
    }
  }, [existing])

  if (id && !existing) {
    return <EmptyState icon={BookOpenCheck} title="Čas nije pronađen" description="Nije moguće urediti zapis koji ne postoji ili nije dostupan." action={<Button onClick={() => navigate('/lessons')}>Nazad na časove</Button>} />
  }

  function update<K extends keyof LessonInput>(key: K, value: LessonInput[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (existing) {
        await updateLesson(existing.id, form)
        showToast('Čas je uspješno ažuriran.')
        navigate(`/lessons/${existing.id}`)
      } else {
        const lesson = await addLesson(form)
        showToast('Novi čas je uspješno dodan.')
        navigate(`/lessons/${lesson.id}`)
      }
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Čas nije sačuvan.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader title={existing ? 'Uredi čas' : 'Novi čas'} subtitle="Tema, grupa i domaći zadatak" back />
      <form onSubmit={submit}>
        {error && <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <Card className="space-y-5 p-5">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Datum" htmlFor="datum">
              <input id="datum" type="date" className="field" value={form.datum} onChange={(event) => update('datum', event.target.value)} required />
            </FormField>
            <FormField label="Grupa" htmlFor="grupa">
              <input id="grupa" className="field" list="lesson-groups" value={form.grupa} onChange={(event) => update('grupa', event.target.value)} placeholder="Grupa A" required />
              <datalist id="lesson-groups">{groups.map((group) => <option key={group} value={group} />)}</datalist>
            </FormField>
          </div>

          <FormField label="Tema časa" htmlFor="tema_casa">
            <textarea id="tema_casa" className="textarea-field" value={form.tema_casa} onChange={(event) => update('tema_casa', event.target.value)} placeholder="Šta je obrađeno na času?" required autoFocus />
          </FormField>

          <FormField label="Domaći zadatak" htmlFor="domaci_zadatak">
            <textarea id="domaci_zadatak" className="textarea-field" value={form.domaci_zadatak} onChange={(event) => update('domaci_zadatak', event.target.value)} placeholder="Zadatak do sljedećeg časa" />
          </FormField>

          <FormField label="Opšta napomena" htmlFor="opsta_napomena">
            <textarea id="opsta_napomena" className="textarea-field" value={form.opsta_napomena} onChange={(event) => update('opsta_napomena', event.target.value)} placeholder="Atmosfera, materijali, podsjetnici..." />
          </FormField>
        </Card>

        <div className="sticky bottom-24 z-20 -mx-4 mt-5 flex gap-3 border-t border-slate-200/70 bg-[#F7F6F1]/95 px-4 pb-2 pt-3 backdrop-blur-xl">
          <Button type="button" variant="secondary" fullWidth onClick={() => navigate(-1)}>Odustani</Button>
          <Button type="submit" fullWidth loading={saving}>Sačuvaj čas</Button>
        </div>
      </form>
    </div>
  )
}
