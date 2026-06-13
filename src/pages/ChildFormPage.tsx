import { UserX } from 'lucide-react'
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
import type { ChildInput, ChildStatus } from '../types'

function createEmptyForm(): ChildInput {
  return {
    ime_prezime: '',
    grupa: '',
    status: 'aktivan',
    datum_upisa: todayIso(),
    kontakt_roditelja: '',
    opsta_napomena: ''
  }
}

export function ChildFormPage() {
  const { id } = useParams()
  const { children, addChild, updateChild } = useData()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const existing = children.find((child) => child.id === id)
  const [form, setForm] = useState<ChildInput>(createEmptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (existing) {
      const { ime_prezime, grupa, status, datum_upisa, kontakt_roditelja, opsta_napomena } = existing
      setForm({ ime_prezime, grupa, status, datum_upisa, kontakt_roditelja, opsta_napomena })
    }
  }, [existing])

  if (id && !existing) {
    return <EmptyState icon={UserX} title="Dijete nije pronađeno" description="Nije moguće urediti zapis koji ne postoji ili nije dostupan." action={<Button onClick={() => navigate('/children')}>Nazad na listu</Button>} />
  }

  function update<K extends keyof ChildInput>(key: K, value: ChildInput[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (existing) {
        await updateChild(existing.id, form)
        showToast('Podaci o djetetu su ažurirani.')
        navigate(`/children/${existing.id}`)
      } else {
        const child = await addChild(form)
        showToast('Novo dijete je uspješno dodano.')
        navigate(`/children/${child.id}`)
      }
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Podaci nisu sačuvani.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader title={existing ? 'Uredi dijete' : 'Novo dijete'} subtitle="Osnovni podaci i kontakt" back />
      <form onSubmit={submit}>
        {error && <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <Card className="space-y-5 p-5">
          <FormField label="Ime i prezime" htmlFor="ime_prezime">
            <input id="ime_prezime" className="field" value={form.ime_prezime} onChange={(event) => update('ime_prezime', event.target.value)} placeholder="npr. Ahmed Hadžić" required autoFocus />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Grupa" htmlFor="grupa">
              <input id="grupa" className="field" value={form.grupa} onChange={(event) => update('grupa', event.target.value)} placeholder="Grupa A" required />
            </FormField>
            <FormField label="Status" htmlFor="status">
              <select id="status" className="field" value={form.status} onChange={(event) => update('status', event.target.value as ChildStatus)}>
                <option value="aktivan">Aktivan</option>
                <option value="pauzira">Pauzira</option>
                <option value="neaktivan">Neaktivan</option>
              </select>
            </FormField>
          </div>

          <FormField label="Datum upisa" htmlFor="datum_upisa">
            <input id="datum_upisa" type="date" className="field" value={form.datum_upisa} onChange={(event) => update('datum_upisa', event.target.value)} required />
          </FormField>

          <FormField label="Kontakt roditelja" htmlFor="kontakt_roditelja" hint="Broj telefona ili drugi kontakt">
            <input id="kontakt_roditelja" className="field" value={form.kontakt_roditelja} onChange={(event) => update('kontakt_roditelja', event.target.value)} placeholder="061 123 456" inputMode="tel" />
          </FormField>

          <FormField label="Opšta napomena" htmlFor="opsta_napomena">
            <textarea id="opsta_napomena" className="textarea-field" value={form.opsta_napomena} onChange={(event) => update('opsta_napomena', event.target.value)} placeholder="Važne informacije, navike, dogovori..." />
          </FormField>
        </Card>

        <div className="sticky bottom-24 z-20 -mx-4 mt-5 flex gap-3 border-t border-slate-200/70 bg-[#F7F6F1]/95 px-4 pb-2 pt-3 backdrop-blur-xl">
          <Button type="button" variant="secondary" fullWidth onClick={() => navigate(-1)}>Odustani</Button>
          <Button type="submit" fullWidth loading={saving}>Sačuvaj</Button>
        </div>
      </form>
    </div>
  )
}
