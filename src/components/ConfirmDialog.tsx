import { AlertTriangle, X } from 'lucide-react'
import { useEffect } from 'react'
import { Button } from './Button'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  loading?: boolean
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({ open, title, description, confirmLabel = 'Obriši', loading, onConfirm, onClose }: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !loading) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [loading, onClose, open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-forest-950/45 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <button type="button" className="absolute inset-0 cursor-default" onClick={loading ? undefined : onClose} aria-label="Zatvori potvrdu" />
      <div className="safe-bottom relative w-full max-w-sm rounded-[2rem] bg-white p-5 shadow-2xl">
        <button type="button" onClick={onClose} disabled={loading} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-2xl bg-slate-100 text-slate-500 disabled:opacity-50" aria-label="Zatvori">
          <X size={18} />
        </button>
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle size={25} />
        </div>
        <h2 id="confirm-title" className="mt-5 text-xl font-bold text-slate-900">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>Odustani</Button>
          <Button type="button" variant="danger" loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  )
}
