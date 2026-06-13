import { ChevronRight, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Child } from '../types'
import { initials } from '../lib/utils'
import { Card } from './Card'
import { StatusBadge } from './StatusBadge'

export function ChildCard({ child }: { child: Child }) {
  return (
    <Link to={`/children/${child.id}`} className="block active:scale-[0.99]">
      <Card className="flex items-center gap-3 p-3.5 transition hover:border-forest-100">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-forest-100 font-bold text-forest-800">
          {initials(child.ime_prezime)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-semibold text-slate-900">{child.ime_prezime}</h3>
            <StatusBadge status={child.status} className="hidden sm:inline-flex" />
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
            <span>{child.grupa}</span>
            {child.kontakt_roditelja && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1"><Phone size={12} /> {child.kontakt_roditelja}</span>
              </>
            )}
          </div>
        </div>
        <ChevronRight className="shrink-0 text-slate-300" size={20} />
      </Card>
    </Link>
  )
}
