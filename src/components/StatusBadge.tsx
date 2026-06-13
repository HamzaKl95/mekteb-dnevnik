import { cn } from '../lib/utils'
import type { AttendanceStatus, ChildStatus } from '../types'

const childStyles: Record<ChildStatus, string> = {
  aktivan: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  pauzira: 'bg-amber-50 text-amber-700 ring-amber-600/10',
  neaktivan: 'bg-slate-100 text-slate-600 ring-slate-500/10'
}

const attendanceStyles: Record<AttendanceStatus, string> = {
  prisutan: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  odsutan: 'bg-red-50 text-red-700 ring-red-600/10',
  kasnio: 'bg-amber-50 text-amber-700 ring-amber-600/10',
  opravdano: 'bg-blue-50 text-blue-700 ring-blue-600/10'
}

export function StatusBadge({ status, className }: { status: ChildStatus | AttendanceStatus; className?: string }) {
  const style = status in childStyles ? childStyles[status as ChildStatus] : attendanceStyles[status as AttendanceStatus]
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset', style, className)}>{status}</span>
}
