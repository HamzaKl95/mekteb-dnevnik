import { CalendarDays, ChevronRight, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Child } from '../types'
import { formatDate, initials } from '../lib/utils'
import { Card } from './Card'
import { StatusBadge } from './StatusBadge'

export function ChildCard({ child }: { child: Child }) {
  return (
    <Link to={`/children/${child.id}`} className="block transition active:scale-[0.99]">
      <Card className="group p-4 transition hover:border-forest-100 hover:shadow-lg">
        <div className="flex items-start gap-3">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-[1.25rem] bg-forest-100 text-base font-bold text-forest-800">
            {initials(child.ime_prezime)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate text-base font-bold text-slate-900">{child.ime_prezime}</h3>
                <p className="mt-1 text-xs font-semibold text-forest-700">{child.grupa}</p>
              </div>
              <StatusBadge status={child.status} />
            </div>
          </div>
          <ChevronRight className="mt-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5" size={20} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><CalendarDays size={14} /> Upis {formatDate(child.datum_upisa, { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          {child.kontakt_roditelja && <span className="flex min-w-0 items-center gap-1.5"><Phone size={14} /><span className="truncate">{child.kontakt_roditelja}</span></span>}
        </div>
      </Card>
    </Link>
  )
}
