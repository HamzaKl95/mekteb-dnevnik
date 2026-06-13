import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { demoAttendance, demoChildren, demoLessons, demoProgress } from '../lib/demoData'
import { compareByDateDesc, createId } from '../lib/utils'
import { supabase } from '../lib/supabase'
import type { Attendance, AttendanceInput, Child, ChildInput, Lesson, LessonInput, ProgressEntry, ProgressInput } from '../types'
import { useAuth } from './AuthContext'

interface DataContextValue {
  children: Child[]
  progress: ProgressEntry[]
  lessons: Lesson[]
  attendance: Attendance[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  addChild: (input: ChildInput) => Promise<Child>
  updateChild: (id: string, input: ChildInput) => Promise<void>
  deleteChild: (id: string) => Promise<void>
  addProgress: (input: ProgressInput) => Promise<void>
  updateProgress: (id: string, input: ProgressInput) => Promise<void>
  deleteProgress: (id: string) => Promise<void>
  addLesson: (input: LessonInput) => Promise<Lesson>
  updateLesson: (id: string, input: LessonInput) => Promise<void>
  deleteLesson: (id: string) => Promise<void>
  saveAttendance: (lessonId: string, entries: AttendanceInput[]) => Promise<void>
}

const DataContext = createContext<DataContextValue | null>(null)
const STORAGE_KEY = 'mekteb-demo-data-v1'

type StoredData = Pick<DataContextValue, 'children' | 'progress' | 'lessons' | 'attendance'>

function initialDemoData(): StoredData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<StoredData>
      if (
        Array.isArray(parsed.children) &&
        Array.isArray(parsed.progress) &&
        Array.isArray(parsed.lessons) &&
        Array.isArray(parsed.attendance)
      ) {
        return {
          children: [...parsed.children].sort((a, b) => a.ime_prezime.localeCompare(b.ime_prezime, 'bs')),
          progress: [...parsed.progress].sort(compareByDateDesc),
          lessons: [...parsed.lessons].sort(compareByDateDesc),
          attendance: [...parsed.attendance]
        }
      }
    }
  } catch {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Storage može biti blokiran pravilima preglednika.
    }
  }
  return {
    children: [...demoChildren],
    progress: [...demoProgress].sort(compareByDateDesc),
    lessons: [...demoLessons].sort(compareByDateDesc),
    attendance: [...demoAttendance]
  }
}

function normalizeChild(input: ChildInput): ChildInput {
  return {
    ...input,
    ime_prezime: input.ime_prezime.trim(),
    grupa: input.grupa.trim(),
    kontakt_roditelja: input.kontakt_roditelja.trim(),
    opsta_napomena: input.opsta_napomena.trim()
  }
}

function normalizeProgress(input: ProgressInput): ProgressInput {
  return {
    ...input,
    trenutno_gradivo: input.trenutno_gradivo.trim(),
    sta_je_preslo: input.sta_je_preslo.trim(),
    sljedece_za_nauciti: input.sljedece_za_nauciti.trim(),
    ocjena_napomena: input.ocjena_napomena.trim(),
    posebna_napomena: input.posebna_napomena.trim()
  }
}

function normalizeLesson(input: LessonInput): LessonInput {
  return {
    ...input,
    grupa: input.grupa.trim(),
    tema_casa: input.tema_casa.trim(),
    domaci_zadatak: input.domaci_zadatak.trim(),
    opsta_napomena: input.opsta_napomena.trim()
  }
}

export function DataProvider({ children: content }: { children: ReactNode }) {
  const { user, demoMode } = useAuth()
  const [state, setState] = useState<StoredData>(() => demoMode ? initialDemoData() : { children: [], progress: [], lessons: [], attendance: [] })
  const [loading, setLoading] = useState(!demoMode)
  const [error, setError] = useState<string | null>(null)

  const updateDemo = useCallback((updater: (current: StoredData) => StoredData) => {
    setState(updater)
  }, [])

  useEffect(() => {
    if (!demoMode) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Aplikacija ostaje upotrebljiva i kada preglednik blokira storage.
    }
  }, [demoMode, state])

  const refresh = useCallback(async () => {
    if (!user) return
    if (demoMode) {
      setState(initialDemoData())
      return
    }

    if (!supabase) {
      setError('Supabase nije konfigurisan.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    const [childrenResult, progressResult, lessonsResult, attendanceResult] = await Promise.all([
      supabase.from('children').select('*').order('ime_prezime'),
      supabase.from('progress_entries').select('*').order('datum', { ascending: false }).order('created_at', { ascending: false }),
      supabase.from('lessons').select('*').order('datum', { ascending: false }).order('created_at', { ascending: false }),
      supabase.from('attendance').select('*')
    ])
    const firstError = childrenResult.error ?? progressResult.error ?? lessonsResult.error ?? attendanceResult.error
    if (firstError) {
      setError(firstError.message)
    } else {
      setState({
        children: childrenResult.data ?? [],
        progress: progressResult.data ?? [],
        lessons: lessonsResult.data ?? [],
        attendance: attendanceResult.data ?? []
      })
    }
    setLoading(false)
  }, [demoMode, user])

  useEffect(() => { void refresh() }, [refresh])

  const value = useMemo<DataContextValue>(() => ({
    ...state,
    loading,
    error,
    refresh,
    addChild: async (input) => {
      const normalized = normalizeChild(input)
      if (demoMode) {
        const now = new Date().toISOString()
        const child: Child = { ...normalized, id: createId(), created_at: now, updated_at: now }
        updateDemo((current) => ({ ...current, children: [...current.children, child].sort((a, b) => a.ime_prezime.localeCompare(b.ime_prezime, 'bs')) }))
        return child
      }
      const { data, error: insertError } = await supabase!.from('children').insert(normalized).select().single()
      if (insertError) throw insertError
      await refresh()
      return data
    },
    updateChild: async (id, input) => {
      const normalized = normalizeChild(input)
      if (demoMode) {
        updateDemo((current) => ({ ...current, children: current.children.map((child) => child.id === id ? { ...child, ...normalized, updated_at: new Date().toISOString() } : child).sort((a, b) => a.ime_prezime.localeCompare(b.ime_prezime, 'bs')) }))
        return
      }
      const { error: updateError } = await supabase!.from('children').update(normalized).eq('id', id)
      if (updateError) throw updateError
      await refresh()
    },
    deleteChild: async (id) => {
      if (demoMode) {
        updateDemo((current) => ({
          children: current.children.filter((child) => child.id !== id),
          progress: current.progress.filter((entry) => entry.child_id !== id),
          lessons: current.lessons,
          attendance: current.attendance.filter((entry) => entry.child_id !== id)
        }))
        return
      }
      const { error: deleteError } = await supabase!.from('children').delete().eq('id', id)
      if (deleteError) throw deleteError
      await refresh()
    },
    addProgress: async (input) => {
      const normalized = normalizeProgress(input)
      if (demoMode) {
        const now = new Date().toISOString()
        const entry: ProgressEntry = { ...normalized, id: createId(), created_at: now, updated_at: now }
        updateDemo((current) => ({ ...current, progress: [entry, ...current.progress].sort(compareByDateDesc) }))
        return
      }
      const { error: insertError } = await supabase!.from('progress_entries').insert(normalized)
      if (insertError) throw insertError
      await refresh()
    },
    updateProgress: async (id, input) => {
      const normalized = normalizeProgress(input)
      if (demoMode) {
        updateDemo((current) => ({
          ...current,
          progress: current.progress
            .map((entry) => entry.id === id ? { ...entry, ...normalized, updated_at: new Date().toISOString() } : entry)
            .sort(compareByDateDesc)
        }))
        return
      }
      const { error: updateError } = await supabase!.from('progress_entries').update(normalized).eq('id', id)
      if (updateError) throw updateError
      await refresh()
    },
    deleteProgress: async (id) => {
      if (demoMode) {
        updateDemo((current) => ({ ...current, progress: current.progress.filter((entry) => entry.id !== id) }))
        return
      }
      const { error: deleteError } = await supabase!.from('progress_entries').delete().eq('id', id)
      if (deleteError) throw deleteError
      await refresh()
    },
    addLesson: async (input) => {
      const normalized = normalizeLesson(input)
      if (demoMode) {
        const lesson: Lesson = { ...normalized, id: createId(), created_at: new Date().toISOString() }
        updateDemo((current) => ({ ...current, lessons: [lesson, ...current.lessons].sort(compareByDateDesc) }))
        return lesson
      }
      const { data, error: insertError } = await supabase!.from('lessons').insert(normalized).select().single()
      if (insertError) throw insertError
      await refresh()
      return data
    },
    updateLesson: async (id, input) => {
      const normalized = normalizeLesson(input)
      const groupChanged = state.lessons.find((lesson) => lesson.id === id)?.grupa !== normalized.grupa
      if (demoMode) {
        updateDemo((current) => ({
          ...current,
          lessons: current.lessons.map((lesson) => lesson.id === id ? { ...lesson, ...normalized } : lesson).sort(compareByDateDesc),
          attendance: groupChanged ? current.attendance.filter((entry) => entry.lesson_id !== id) : current.attendance
        }))
        return
      }
      const { error: updateError } = await supabase!.from('lessons').update(normalized).eq('id', id)
      if (updateError) throw updateError
      if (groupChanged) {
        const { error: attendanceError } = await supabase!.rpc('replace_lesson_attendance', { p_lesson_id: id, p_entries: [] })
        if (attendanceError) throw attendanceError
      }
      await refresh()
    },
    deleteLesson: async (id) => {
      if (demoMode) {
        updateDemo((current) => ({ ...current, lessons: current.lessons.filter((lesson) => lesson.id !== id), attendance: current.attendance.filter((entry) => entry.lesson_id !== id) }))
        return
      }
      const { error: deleteError } = await supabase!.from('lessons').delete().eq('id', id)
      if (deleteError) throw deleteError
      await refresh()
    },
    saveAttendance: async (lessonId, entries) => {
      if (demoMode) {
        const nextEntries = entries.map<Attendance>((entry) => ({ ...entry, id: createId(), created_at: new Date().toISOString() }))
        updateDemo((current) => ({ ...current, attendance: [...current.attendance.filter((entry) => entry.lesson_id !== lessonId), ...nextEntries] }))
        return
      }
      const pEntries = entries.map(({ child_id, status, napomena }) => ({ child_id, status, napomena: napomena.trim() }))
      const { error: replaceError } = await supabase!.rpc('replace_lesson_attendance', { p_lesson_id: lessonId, p_entries: pEntries })
      if (replaceError) throw replaceError
      await refresh()
    }
  }), [demoMode, error, loading, refresh, state, updateDemo])

  return <DataContext.Provider value={value}>{content}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData mora biti unutar DataProvider-a')
  return context
}
