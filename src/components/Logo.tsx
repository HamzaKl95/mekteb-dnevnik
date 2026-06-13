import { BookOpenText } from 'lucide-react'
import { cn } from '../lib/utils'

export function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className={cn(
        'grid shrink-0 place-items-center rounded-2xl border border-gold-300/70 bg-forest-900 text-gold-300 shadow-sm',
        compact ? 'h-10 w-10' : 'h-14 w-14'
      )}>
        <BookOpenText size={compact ? 21 : 28} strokeWidth={1.8} />
      </div>
      <div>
        <p className={cn('font-semibold leading-none tracking-tight', compact ? 'text-base' : 'text-xl', light ? 'text-white' : 'text-forest-950')}>Mekteb Dnevnik</p>
        {!compact && <p className={cn('mt-1.5 text-xs font-medium tracking-wide', light ? 'text-forest-100' : 'text-slate-500')}>ZNANJE • ODGOJ • NAPREDAK</p>}
      </div>
    </div>
  )
}
