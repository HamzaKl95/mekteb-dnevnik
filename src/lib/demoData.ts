import type { Attendance, Child, Lesson, ProgressEntry } from '../types'
import { toLocalIsoDate } from './utils'

const now = new Date()
const iso = (daysAgo: number) => {
  const date = new Date(now)
  date.setDate(date.getDate() - daysAgo)
  return toLocalIsoDate(date)
}

export const demoChildren: Child[] = [
  {
    id: 'demo-child-1',
    ime_prezime: 'Ahmed Hadžić',
    grupa: 'Grupa A',
    status: 'aktivan',
    datum_upisa: iso(210),
    kontakt_roditelja: '061 222 333',
    opsta_napomena: 'Redovan i motivisan. Dobro reaguje na kratko ponavljanje.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'demo-child-2',
    ime_prezime: 'Merjem Alić',
    grupa: 'Grupa A',
    status: 'aktivan',
    datum_upisa: iso(180),
    kontakt_roditelja: '062 444 555',
    opsta_napomena: 'Posebno lijepo napreduje u učenju sura.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'demo-child-3',
    ime_prezime: 'Omer Delić',
    grupa: 'Grupa B',
    status: 'pauzira',
    datum_upisa: iso(320),
    kontakt_roditelja: '063 777 888',
    opsta_napomena: 'Pauza do početka narednog mjeseca.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'demo-child-4',
    ime_prezime: 'Sara Kovačević',
    grupa: 'Grupa B',
    status: 'aktivan',
    datum_upisa: iso(95),
    kontakt_roditelja: '060 123 456',
    opsta_napomena: '',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
]

export const demoProgress: ProgressEntry[] = [
  {
    id: 'demo-progress-1',
    child_id: 'demo-child-1',
    datum: iso(2),
    oblast: 'Sufara',
    trenutno_gradivo: 'Spajanje harfova sa kesrom',
    sta_je_preslo: 'Stranice 18-19',
    sljedece_za_nauciti: 'Stranica 20 i ponavljanje',
    ocjena_napomena: 'Vrlo dobro, sporije kod dužih riječi.',
    posebna_napomena: '',
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-progress-2',
    child_id: 'demo-child-2',
    datum: iso(4),
    oblast: 'Sure',
    trenutno_gradivo: 'Sura El-Fil',
    sta_je_preslo: 'Prva tri ajeta',
    sljedece_za_nauciti: 'Završiti suru',
    ocjena_napomena: 'Odlično pamćenje i pravilan izgovor.',
    posebna_napomena: 'Pohvaliti na sljedećem času.',
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-progress-3',
    child_id: 'demo-child-4',
    datum: iso(8),
    oblast: 'Namaz',
    trenutno_gradivo: 'Redoslijed namaskih ruknova',
    sta_je_preslo: 'Praktično pokazala sabah-namaz',
    sljedece_za_nauciti: 'Utvrditi ettehijjatu',
    ocjena_napomena: 'Dobar napredak.',
    posebna_napomena: '',
    created_at: new Date().toISOString()
  }
]

export const demoLessons: Lesson[] = [
  {
    id: 'demo-lesson-1',
    datum: iso(2),
    grupa: 'Grupa A',
    tema_casa: 'Lijepo ponašanje prema roditeljima',
    domaci_zadatak: 'Napisati tri primjera dobrog djela prema roditeljima.',
    opsta_napomena: 'Ponoviti dovu za roditelje.',
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-lesson-2',
    datum: iso(6),
    grupa: 'Grupa B',
    tema_casa: 'Abdest i priprema za namaz',
    domaci_zadatak: 'Uvježbati redoslijed abdesta.',
    opsta_napomena: '',
    created_at: new Date().toISOString()
  }
]

export const demoAttendance: Attendance[] = [
  { id: 'a1', lesson_id: 'demo-lesson-1', child_id: 'demo-child-1', status: 'prisutan', napomena: '', created_at: new Date().toISOString() },
  { id: 'a2', lesson_id: 'demo-lesson-1', child_id: 'demo-child-2', status: 'kasnio', napomena: 'Kasnila 10 minuta.', created_at: new Date().toISOString() },
  { id: 'a3', lesson_id: 'demo-lesson-2', child_id: 'demo-child-4', status: 'prisutan', napomena: '', created_at: new Date().toISOString() }
]
