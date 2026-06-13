export type ChildStatus = 'aktivan' | 'pauzira' | 'neaktivan'
export type ProgressArea = 'Sufara' | 'Sure' | 'Dove' | 'Namaz' | 'Ilmihal' | 'Ahlak' | 'Ostalo'
export type AttendanceStatus = 'prisutan' | 'odsutan' | 'kasnio' | 'opravdano'

export interface Child {
  id: string
  user_id?: string
  ime_prezime: string
  grupa: string
  status: ChildStatus
  datum_upisa: string
  kontakt_roditelja: string
  opsta_napomena: string
  created_at: string
  updated_at: string
}

export interface ProgressEntry {
  id: string
  user_id?: string
  child_id: string
  datum: string
  oblast: ProgressArea
  trenutno_gradivo: string
  sta_je_preslo: string
  sljedece_za_nauciti: string
  ocjena_napomena: string
  posebna_napomena: string
  created_at: string
  updated_at?: string
}

export interface Lesson {
  id: string
  user_id?: string
  datum: string
  grupa: string
  tema_casa: string
  domaci_zadatak: string
  opsta_napomena: string
  created_at: string
}

export interface Attendance {
  id: string
  user_id?: string
  lesson_id: string
  child_id: string
  status: AttendanceStatus
  napomena: string
  created_at: string
}

export type ChildInput = Omit<Child, 'id' | 'created_at' | 'updated_at' | 'user_id'>
export type ProgressInput = Omit<ProgressEntry, 'id' | 'created_at' | 'updated_at' | 'user_id'>
export type LessonInput = Omit<Lesson, 'id' | 'created_at' | 'user_id'>
export type AttendanceInput = Omit<Attendance, 'id' | 'created_at' | 'user_id'>

export interface AppUser {
  id: string
  email: string
  role: 'super_admin'
}
