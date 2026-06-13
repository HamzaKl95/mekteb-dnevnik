import { LoaderCircle } from 'lucide-react'
import { Logo } from './Logo'

export function LoadingScreen() {
  return (
    <div className="grid min-h-dvh place-items-center bg-[#f4f6f1] px-6">
      <div className="flex flex-col items-center gap-5">
        <Logo />
        <LoaderCircle className="animate-spin text-forest-700" size={24} />
      </div>
    </div>
  )
}
