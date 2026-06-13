import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/utils'

type ToastTone = 'success' | 'error' | 'info'

interface ToastItem {
  id: number
  message: string
  tone: ToastTone
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const toneStyles: Record<ToastTone, string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  error: 'border-red-200 bg-red-50 text-red-900',
  info: 'border-forest-200 bg-white text-forest-950'
}

const toneIcons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = nextId.current++
    setToasts((current) => [...current.slice(-2), { id, message, tone }])
    window.setTimeout(() => dismiss(id), 3800)
  }, [dismiss])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[80] mx-auto flex max-w-md flex-col gap-2 px-4 pt-[max(1rem,env(safe-area-inset-top))]" aria-live="polite">
        {toasts.map((toast) => {
          const Icon = toneIcons[toast.tone]
          return (
            <div key={toast.id} className={cn('pointer-events-auto flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-3 shadow-xl shadow-slate-900/10', toneStyles[toast.tone])}>
              <Icon className="shrink-0" size={20} />
              <p className="min-w-0 flex-1 text-sm font-semibold leading-5">{toast.message}</p>
              <button type="button" onClick={() => dismiss(toast.id)} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-current/60 hover:bg-black/5" aria-label="Zatvori poruku">
                <X size={17} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast mora biti unutar ToastProvider-a')
  return context
}
