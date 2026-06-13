import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-forest-200 bg-white/60 px-6 py-10 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-forest-50 text-forest-700">
        <Icon size={25} />
      </div>
      <h3 className="mt-4 font-semibold text-forest-950">{title}</h3>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
