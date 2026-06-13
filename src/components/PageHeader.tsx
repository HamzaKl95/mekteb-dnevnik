import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'

export function PageHeader({ title, subtitle, back = false, action }: { title: string; subtitle?: string; back?: boolean; action?: ReactNode }) {
  const navigate = useNavigate()
  return (
    <div className="mb-6 flex min-h-14 items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        {back && (
          <button type="button" onClick={() => navigate(-1)} aria-label="Nazad" className="icon-button">
            <ArrowLeft size={21} />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-[1.65rem] font-bold tracking-tight text-forest-950">{title}</h1>
          {subtitle && <p className="mt-1 truncate text-sm text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}
