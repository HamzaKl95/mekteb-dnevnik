import { BookOpen, ChevronRight, Edit3, RotateCcw, Trash2 } from 'lucide-react'
import type { ProgressEntry } from '../types'
import { formatDate } from '../lib/utils'
import { Card } from './Card'

export function ProgressCard({ entry, childName, onEdit, onDelete, compact = false }: { entry: ProgressEntry; childName?: string; onEdit?: () => void; onDelete?: () => void; compact?: boolean }) {
  return (
    <Card className="relative overflow-hidden p-4">
      <div className="absolute inset-y-0 left-0 w-1 bg-gold-400" />
      <div className="flex items-start gap-3 pl-1">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest-50 text-forest-700">
          <BookOpen size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gold-600">{entry.oblast}</p>
              <h3 className="mt-1 line-clamp-2 font-bold leading-snug text-slate-900">{entry.trenutno_gradivo || 'Unos napretka'}</h3>
            </div>
            <span className="shrink-0 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-500">{formatDate(entry.datum, { day: '2-digit', month: 'short' })}</span>
          </div>
          {childName && <p className="mt-1.5 truncate text-sm font-bold text-forest-700">{childName}</p>}
          {!compact && (
            <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              {entry.sta_je_preslo && <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Savladano</p><p className="mt-0.5">{entry.sta_je_preslo}</p></div>}
              {entry.sljedece_za_nauciti && <div className="rounded-2xl bg-gold-50 p-3"><p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gold-600"><RotateCcw size={13} /> Sljedeće / ponoviti</p><p className="mt-1 text-slate-700">{entry.sljedece_za_nauciti}</p></div>}
              {entry.ocjena_napomena && <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Ocjena i napomena</p><p className="mt-0.5">{entry.ocjena_napomena}</p></div>}
              {entry.posebna_napomena && <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Posebna napomena</p><p className="mt-0.5">{entry.posebna_napomena}</p></div>}
            </div>
          )}
        </div>
        {compact && <ChevronRight className="mt-3 shrink-0 text-slate-300" size={18} />}
      </div>
      {(onEdit || onDelete) && !compact && (
        <div className="mt-3 flex justify-end gap-2 border-t border-slate-100 pt-3">
          {onEdit && <button type="button" onClick={onEdit} className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-forest-700 hover:bg-forest-50"><Edit3 size={15} /> Uredi</button>}
          {onDelete && <button type="button" onClick={onDelete} className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-red-600 hover:bg-red-50"><Trash2 size={15} /> Obriši</button>}
        </div>
      )}
    </Card>
  )
}
