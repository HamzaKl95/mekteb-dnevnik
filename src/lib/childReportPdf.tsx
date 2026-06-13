import { Document, Font, Page, StyleSheet, Text, View, pdf } from '@react-pdf/renderer'
import type { Attendance, Child, Lesson, ProgressEntry } from '../types'
import { formatDate, todayIso } from './utils'

const baseUrl = `${window.location.origin}${import.meta.env.BASE_URL}`

Font.register({
  family: 'Noto Sans',
  fonts: [
    { src: `${baseUrl}fonts/NotoSans-Regular.ttf`, fontWeight: 400 },
    { src: `${baseUrl}fonts/NotoSans-Bold.ttf`, fontWeight: 700 }
  ]
})

const styles = StyleSheet.create({
  page: { paddingTop: 38, paddingRight: 38, paddingBottom: 54, paddingLeft: 38, fontFamily: 'Noto Sans', fontSize: 9.5, color: '#334155', lineHeight: 1.45 },
  brand: { color: '#A67C18', fontSize: 9, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase' },
  title: { marginTop: 7, color: '#123F32', fontSize: 23, fontWeight: 700 },
  childName: { marginTop: 4, color: '#1E293B', fontSize: 15, fontWeight: 700 },
  metaRow: { marginTop: 13, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#D7E0DB', flexDirection: 'row', justifyContent: 'space-between' },
  metaItem: { width: '48%' },
  label: { color: '#64748B', fontSize: 7.5, fontWeight: 700, letterSpacing: 0.8, textTransform: 'uppercase' },
  value: { marginTop: 2, color: '#1E293B', fontSize: 9.5 },
  section: { marginTop: 20 },
  sectionTitle: { marginBottom: 8, paddingBottom: 5, borderBottomWidth: 1, borderBottomColor: '#D7E0DB', color: '#123F32', fontSize: 12, fontWeight: 700 },
  highlight: { padding: 12, borderLeftWidth: 3, borderLeftColor: '#C9A444', borderRadius: 5, backgroundColor: '#F5F8F6' },
  entry: { marginBottom: 10, padding: 11, borderLeftWidth: 2, borderLeftColor: '#A8C1B5', backgroundColor: '#F8FAF9' },
  entryHeader: { marginBottom: 7, flexDirection: 'row', justifyContent: 'space-between' },
  entryDate: { color: '#123F32', fontWeight: 700 },
  area: { color: '#8A6817', fontWeight: 700 },
  field: { marginTop: 5 },
  fieldLabel: { color: '#64748B', fontSize: 7.5, fontWeight: 700 },
  fieldText: { marginTop: 1, color: '#334155' },
  attendanceRow: { paddingTop: 5, paddingBottom: 5, borderBottomWidth: 1, borderBottomColor: '#EEF2F0', flexDirection: 'row' },
  attendanceDate: { width: '25%', color: '#123F32', fontWeight: 700 },
  attendanceStatus: { width: '25%', textTransform: 'capitalize' },
  attendanceNote: { width: '50%', color: '#64748B' },
  message: { padding: 12, borderRadius: 5, backgroundColor: '#FFF9E8', color: '#334155' },
  empty: { color: '#64748B' },
  footer: { position: 'absolute', left: 38, right: 38, bottom: 22, paddingTop: 7, flexDirection: 'row', justifyContent: 'space-between', color: '#64748B', fontSize: 7.5 }
})

export interface ChildReportOptions {
  from: string
  to: string
  includeBasic: boolean
  includeHistory: boolean
  includeAttendance: boolean
  includeGeneralNotes: boolean
  parentMessage: string
}

interface ReportData {
  child: Child
  progress: ProgressEntry[]
  lessons: Lesson[]
  attendance: Attendance[]
  options: ChildReportOptions
}

function Field({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null
  return <View style={styles.field}><Text style={styles.fieldLabel}>{label}</Text><Text style={styles.fieldText}>{value}</Text></View>
}

function ProgressDetails({ entry }: { entry: ProgressEntry }) {
  return (
    <>
      <Field label="Šta je prešlo" value={entry.sta_je_preslo} />
      <Field label="Trenutno gradivo" value={entry.trenutno_gradivo} />
      <Field label="Sljedeće za naučiti" value={entry.sljedece_za_nauciti} />
      <Field label="Ocjena / napomena" value={entry.ocjena_napomena} />
      <Field label="Posebna napomena" value={entry.posebna_napomena} />
    </>
  )
}

function chunks<T>(items: T[], size: number) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size))
}

function ReportFooter() {
  return (
    <View style={styles.footer} fixed>
      <Text>Izvještaj je generisan iz aplikacije Mekteb Dnevnik.</Text>
      <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
    </View>
  )
}

function ChildProgressReport({ child, progress, lessons, attendance, options }: ReportData) {
  const filteredProgress = progress
    .filter((entry) => entry.child_id === child.id && entry.datum >= options.from && entry.datum <= options.to)
    .sort((a, b) => b.datum.localeCompare(a.datum) || b.created_at.localeCompare(a.created_at))
  const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]))
  const filteredAttendance = attendance
    .filter((entry) => {
      const lesson = lessonById.get(entry.lesson_id)
      return entry.child_id === child.id && lesson && lesson.datum >= options.from && lesson.datum <= options.to
    })
    .sort((a, b) => (lessonById.get(b.lesson_id)?.datum ?? '').localeCompare(lessonById.get(a.lesson_id)?.datum ?? ''))
  const attendanceCounts = filteredAttendance.reduce<Record<string, number>>((counts, entry) => {
    counts[entry.status] = (counts[entry.status] ?? 0) + 1
    return counts
  }, {})
  const latest = filteredProgress[0]
  const historyChunks = options.includeHistory ? chunks(filteredProgress, 5) : []
  const attendanceChunks = options.includeAttendance ? chunks(filteredAttendance, 22) : []

  return (
    <Document title={`Izvještaj o napretku - ${child.ime_prezime}`} author="Mekteb Dnevnik">
      <Page size="A4" style={styles.page} wrap>
        <Text style={styles.brand}>Mekteb Dnevnik</Text>
        <Text style={styles.title}>Izvještaj o napretku</Text>
        <Text style={styles.childName}>{child.ime_prezime}</Text>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}><Text style={styles.label}>Grupa</Text><Text style={styles.value}>{child.grupa || 'Nije unesena'}</Text></View>
          <View style={styles.metaItem}><Text style={styles.label}>Period izvještaja</Text><Text style={styles.value}>{formatDate(options.from)} - {formatDate(options.to)}</Text></View>
        </View>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}><Text style={styles.label}>Datum generisanja</Text><Text style={styles.value}>{formatDate(todayIso())}</Text></View>
          {options.includeBasic && <View style={styles.metaItem}><Text style={styles.label}>Status</Text><Text style={styles.value}>{child.status}</Text></View>}
        </View>

        {options.includeBasic && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Osnovni podaci</Text>
            <Field label="Datum upisa" value={formatDate(child.datum_upisa)} />
            <Field label="Kontakt roditelja" value={child.kontakt_roditelja} />
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Zadnji napredak u periodu</Text>
          {latest ? (
            <View style={styles.highlight} wrap={false}>
              <View style={styles.entryHeader}><Text style={styles.entryDate}>{formatDate(latest.datum)}</Text><Text style={styles.area}>{latest.oblast}</Text></View>
              <ProgressDetails entry={latest} />
            </View>
          ) : <Text style={styles.empty}>Nema unosa napretka u izabranom periodu.</Text>}
        </View>

        {options.includeHistory && !filteredProgress.length && (
          <View style={styles.section}><Text style={styles.sectionTitle}>Historija napretka</Text><Text style={styles.empty}>Nema unosa za prikaz.</Text></View>
        )}

        {options.includeAttendance && !filteredAttendance.length && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Prisustvo</Text>
            <Text style={styles.empty}>Nema evidentiranog prisustva u izabranom periodu.</Text>
          </View>
        )}

        {options.includeGeneralNotes && Boolean(child.opsta_napomena.trim()) && (
          <View style={styles.section}><Text style={styles.sectionTitle}>Opšte napomene</Text><Text>{child.opsta_napomena}</Text></View>
        )}

        {Boolean(options.parentMessage.trim()) && (
          <View style={styles.section}><Text style={styles.sectionTitle}>Poruka roditelju</Text><Text style={styles.message}>{options.parentMessage.trim()}</Text></View>
        )}

        <ReportFooter />
      </Page>

      {historyChunks.map((entries, pageIndex) => (
        <Page key={`history-${pageIndex}`} size="A4" style={styles.page} wrap>
          <Text style={styles.brand}>Mekteb Dnevnik</Text>
          <Text style={styles.childName}>{child.ime_prezime}</Text>
          <View style={styles.section}><Text style={styles.sectionTitle}>Historija napretka{historyChunks.length > 1 ? ` · ${pageIndex + 1}/${historyChunks.length}` : ''}</Text></View>
          {entries.map((entry) => (
            <View key={entry.id} style={styles.entry}>
              <View style={styles.entryHeader}><Text style={styles.entryDate}>{formatDate(entry.datum)}</Text><Text style={styles.area}>{entry.oblast}</Text></View>
              <ProgressDetails entry={entry} />
            </View>
          ))}
          <ReportFooter />
        </Page>
      ))}

      {attendanceChunks.map((entries, pageIndex) => (
        <Page key={`attendance-${pageIndex}`} size="A4" style={styles.page} wrap>
          <Text style={styles.brand}>Mekteb Dnevnik</Text>
          <Text style={styles.childName}>{child.ime_prezime}</Text>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Prisustvo{attendanceChunks.length > 1 ? ` · ${pageIndex + 1}/${attendanceChunks.length}` : ''}</Text>
            {pageIndex === 0 && <Text>Ukupno evidencija: {filteredAttendance.length}. Prisutan: {attendanceCounts.prisutan ?? 0}, odsutan: {attendanceCounts.odsutan ?? 0}, kasnio: {attendanceCounts.kasnio ?? 0}, opravdano: {attendanceCounts.opravdano ?? 0}.</Text>}
            <View style={{ marginTop: 7 }}>
              {entries.map((entry) => (
                <View key={entry.id} style={styles.attendanceRow} wrap={false}>
                  <Text style={styles.attendanceDate}>{formatDate(lessonById.get(entry.lesson_id)?.datum ?? '')}</Text>
                  <Text style={styles.attendanceStatus}>{entry.status}</Text>
                  <Text style={styles.attendanceNote}>{entry.napomena || '-'}</Text>
                </View>
              ))}
            </View>
          </View>
          <ReportFooter />
        </Page>
      ))}
    </Document>
  )
}

function reportSlug(name: string) {
  return name
    .toLocaleLowerCase('bs')
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export async function createChildReportBlob(data: ReportData) {
  return pdf(<ChildProgressReport {...data} />).toBlob()
}

export async function downloadChildReport(data: ReportData) {
  const blob = await createChildReportBlob(data)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `mekteb-izvjestaj-${reportSlug(data.child.ime_prezime)}-${todayIso()}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
