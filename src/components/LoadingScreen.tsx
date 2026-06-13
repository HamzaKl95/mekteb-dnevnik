import { LoaderCircle } from 'lucide-react'
import { Logo } from './Logo'

export function LoadingScreen() {
  return <div className="grid min-h-dvh place-items-center bg-[#F7F6F1] px-6"><div className="flex flex-col items-center rounded-[2rem] border border-white bg-white/70 px-10 py-8 shadow-card"><Logo /><div className="mt-6 flex items-center gap-2 text-sm font-semibold text-slate-500"><LoaderCircle className="animate-spin text-forest-700" size={20} /> Učitavanje podataka...</div></div></div>
}
