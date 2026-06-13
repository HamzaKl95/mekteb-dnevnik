import { GraduationCap } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { EmptyState } from '../components/EmptyState'
import { FormField } from '../components/FormField'
import { PageHeader } from '../components/PageHeader'
import { useData } from '../contexts/DataContext'
import { useToast } from '../contexts/ToastContext'
import { todayIso } from '../lib/utils'
import type { ProgressArea, ProgressInput } from '../types'

const areas: ProgressArea[] = ['Sufara', 'Sure', 'Dove', 'Namaz', 'Ilmihal', 'Ahlak', 'Ostalo']

export function ProgressFormPage() {
  const { id: routeChildId } = useParams()
  const { children, addProgress } = useData()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const routeChild = children.find((child) => child.id === routeChildId)
  const eligibleChildren = children.filter((child) => child.status !== 'neaktivan' || child.id === routeChildId)
  const [form, setForm] = useState<ProgressInput>({
    child_id: routeChildId ?? children.find((child) => child.status === 'aktivan')?.id ?? '',
    datum: todayIso(),
    oblast: 'Sufara',
    trenutno_gradivo: '',
    sta_je_preslo: '',
    sljedece_za_nauciti: '',
    ocjena_napomena: '',
    posebna_napomena: ''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  if (routeChildId && !routeChild) {
    return <EmptyState icon={GraduationCap} title="Dijete nije pronađeno" description="Napredak nije moguće dodati za zapis koji ne postoji." action={<Button onClick={() => navigate('/children')}>Nazad na listu</Button>} />
  }

  if (!eligibleChildren.length) {
    return <EmptyState icon={GraduationCap} title="Nema dostupne djece" description="Prvo dodajte aktivno dijete, zatim unesite njegov napredak." action={<Button onClick={() => navigate('/children/new')}>Dodaj dijete</Button>} />
  }

  function update<K extends keyof ProgressInput>(key: K, value: ProgressInput[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await addProgress(form)
      showToast('Napredak je uspješno sačuvan.')
      navigate(`/children/${form.child_id}`)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unos nije sačuvan.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader title="Novi napredak" subtitle="Zabilježite šta je dijete učilo" back />
      <form onSubmit={submit}>
        {error && <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <Card className="space-y-5 p-5">
          <FormField label="Dijete" htmlFor="child_id">
            <select id="child_id" className="field" value={form.child_id} onChange={(event) => update('child_id', event.target.value)} required disabled={Boolean(routeChildId)}>
              <option value="">Odaberite dijete</option>
              {eligibleChildren.map((child) => <option key={child.id} value={child.id}>{child.ime_prezime} • {child.grupa}</option>)}
            </select>
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Datum" htmlFor="datum">
              <input id="datum" type="date" className="field" value={form.datum} onChange={(event) => update('datum', event.target.value)} required />
            </FormField>
            <FormField label="Oblast" htmlFor="oblast">
              <select id="oblast" className="field" value={form.oblast} onChange={(event) => update('oblast', event.target.value as ProgressArea)}>
                {areas.map((area) => <option key={area} value={area}>{area}</option>)}
              </select>
            </FormField>
          </div>

          <FormField label="Trenutno gradivo" htmlFor="trenutno_gradivo">
            <input id="trenutno_gradivo" className="field" value={form.trenutno_gradivo} onChange={(event) => update('trenutno_gradivo', event.target.value)} placeholder="npr. Sura El-Fil, stranica 20..." required />
          </FormField>

          <FormField label="Šta je prešlo" htmlFor="sta_je_preslo">
            <textarea id="sta_je_preslo" className="textarea-field" value={form.sta_je_preslo} onChange={(event) => update('sta_je_preslo', event.target.value)} placeholder="Šta je danas uspješno savladano?" />
          </FormField>

          <FormField label="Sljedeće za naučiti" htmlFor="sljedece_za_nauciti">
            <textarea id="sljedece_za_nauciti" className="textarea-field" value={form.sljedece_za_nauciti} onChange={(event) => update('sljedece_za_nauciti', event.target.value)} placeholder="Zadatak do sljedećeg susreta" />
          </FormField>

          <FormField label="Ocjena / napomena" htmlFor="ocjena_napomena">
            <textarea id="ocjena_napomena" className="textarea-field" value={form.ocjena_napomena} onChange={(event) => update('ocjena_napomena', event.target.value)} placeholder="Kvalitet učenja, trud, izgovor..." />
          </FormField>

          <FormField label="Posebna napomena" htmlFor="posebna_napomena">
            <textarea id="posebna_napomena" className="textarea-field" value={form.posebna_napomena} onChange={(event) => update('posebna_napomena', event.target.value)} placeholder="Privatna napomena ili podsjetnik" />
          </FormField>
        </Card>

        <div className="sticky bottom-24 z-20 -mx-4 mt-5 flex gap-3 border-t border-slate-200/70 bg-[#F7F6F1]/95 px-4 pb-2 pt-3 backdrop-blur-xl">
          <Button type="button" variant="secondary" fullWidth onClick={() => navigate(-1)}>Odustani</Button>
          <Button type="submit" fullWidth loading={saving}>Sačuvaj unos</Button>
        </div>
      </form>
    </div>
  )
}
