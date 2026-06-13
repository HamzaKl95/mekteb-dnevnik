import type { Attendance, Child, Lesson, ProgressEntry } from '../types'
import { todayIso } from './utils'

function downloadFile(contents: BlobPart, type: string, filename: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function csvCell(value: unknown) {
  const text = value == null ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

function csv(rows: unknown[][]) {
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(';')).join('\r\n')}`
}

export function exportChildrenCsv(children: Child[]) {
  const rows = children.map((child) => [
    child.id,
    child.ime_prezime,
    child.grupa,
    child.status,
    child.datum_upisa,
    child.kontakt_roditelja,
    child.opsta_napomena,
    child.created_at,
    child.updated_at
  ])
  downloadFile(csv([
    ['id', 'ime_prezime', 'grupa', 'status', 'datum_upisa', 'kontakt_roditelja', 'opsta_napomena', 'created_at', 'updated_at'],
    ...rows
  ]), 'text/csv;charset=utf-8', `mekteb-djeca-${todayIso()}.csv`)
}

export function exportProgressCsv(progress: ProgressEntry[], children: Child[]) {
  const childNames = new Map(children.map((child) => [child.id, child.ime_prezime]))
  const rows = progress.map((entry) => [
    entry.id,
    entry.child_id,
    childNames.get(entry.child_id) ?? '',
    entry.datum,
    entry.oblast,
    entry.trenutno_gradivo,
    entry.sta_je_preslo,
    entry.sljedece_za_nauciti,
    entry.ocjena_napomena,
    entry.posebna_napomena,
    entry.created_at,
    entry.updated_at ?? ''
  ])
  downloadFile(csv([
    ['id', 'child_id', 'ime_djeteta', 'datum', 'oblast', 'trenutno_gradivo', 'sta_je_preslo', 'sljedece_za_nauciti', 'ocjena_napomena', 'posebna_napomena', 'created_at', 'updated_at'],
    ...rows
  ]), 'text/csv;charset=utf-8', `mekteb-napredak-${todayIso()}.csv`)
}

interface FullBackup {
  children: Child[]
  progress: ProgressEntry[]
  lessons: Lesson[]
  attendance: Attendance[]
}

export function exportAllJson(data: FullBackup) {
  downloadFile(
    JSON.stringify({ exported_at: new Date().toISOString(), version: 1, ...data }, null, 2),
    'application/json;charset=utf-8',
    `mekteb-backup-${todayIso()}.json`
  )
}
