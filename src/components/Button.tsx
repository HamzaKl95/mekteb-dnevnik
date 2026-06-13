import { LoaderCircle } from 'lucide-react'
import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '../lib/utils'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  loading?: boolean
  fullWidth?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'primary', loading, fullWidth, children, disabled, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60',
        variant === 'primary' && 'bg-forest-900 text-white shadow-lg shadow-forest-900/15 hover:bg-forest-800',
        variant === 'secondary' && 'border border-forest-200 bg-forest-50 text-forest-900 hover:bg-forest-100',
        variant === 'ghost' && 'text-slate-600 hover:bg-slate-100',
        variant === 'danger' && 'border border-red-100 bg-red-50 text-red-700 hover:bg-red-100',
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading && <LoaderCircle className="animate-spin" size={18} />}
      {children}
    </button>
  )
})
