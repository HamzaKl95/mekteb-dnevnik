export function formatDate(value: string, options?: Intl.DateTimeFormatOptions) {
  if (!value) return 'Nije uneseno'
  return new Intl.DateTimeFormat('bs-BA', options ?? {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(new Date(`${value}${value.length === 10 ? 'T12:00:00' : ''}`))
}

export function toLocalIsoDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayIso() {
  return toLocalIsoDate(new Date())
}

export function compareByDateDesc(
  first: { datum: string; created_at: string },
  second: { datum: string; created_at: string }
) {
  return second.datum.localeCompare(first.datum) || second.created_at.localeCompare(first.created_at)
}

export function createId() {
  return crypto.randomUUID()
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}
