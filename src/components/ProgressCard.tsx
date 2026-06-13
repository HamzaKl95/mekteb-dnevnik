import { BookOpen, ChevronRight, Trash2 } from 'lucide-react'
import type { ProgressEntry } from '../types'
import { formatDate } from '../lib/utils'
import { Card } from './Card'

export function ProgressCard({ entry, childName, onDelete, compact = false }: { entry: ProgressEntry; childName?: string; onDelete?: () => void; compact?: boolean }) {
  return (
    <Card className="relative overflow-hidden">
      <div className="absolute inset-y-0 left-0 w-1 bg-gold-400" />
      <div className="flex items-start gap-3 pl-1">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-forest-50 text-forest-700">
          <BookOpen size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gold-600">{entry.oblast}</p>
              <h3 className="mt-0.5 font-semibold text-slate-900">{entry.trenutno_gradivo || 'Unos napretka'}</h3>
            </div>
            <span className="shrink-0 text-xs text-slate-400">{formatDate(entry.datum, { day: '2-digit', month: 'short' })}</span>
          </div>
          {childName && <p className="mt-1 text-sm font-medium text-forest-700">{childName}</p>}
          {!compact && (
            <div className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
              {entry.sta_je_preslo && <p><strong className="text-slate-700">Prešlo:</strong> {entry.sta_je_preslo}</p>}
              {entry.sljedece_za_nauciti && <p><strong className="text-slate-700">Sljedeće:</strong> {entry.sljedece_za_nauciti}</p>}
              {entry.ocjena_napomena && <p>{entry.ocjena_napomena}</p>}
            </div>
          )}
        </div>
        {compact && <ChevronRight className="mt-2 shrink-0 text-slate-300" size={18} />}
      </div>
      {onDelete && !compact && (
        <button type="button" onClick={onDelete} className="mt-3 ml-auto flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-red-600 hover:bg-red-50">
          <Trash2 size={15} /> Obriši unos
        </button>
      )}
    </Card>
  )
}
