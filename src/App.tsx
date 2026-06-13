import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { Button } from './components/Button'
import { LoadingScreen } from './components/LoadingScreen'
import { DataProvider, useData } from './contexts/DataContext'
import { useAuth } from './contexts/AuthContext'
import { ChildFormPage } from './pages/ChildFormPage'
import { ChildProfilePage } from './pages/ChildProfilePage'
import { ChildrenPage } from './pages/ChildrenPage'
import { DashboardPage } from './pages/DashboardPage'
import { LessonDetailPage } from './pages/LessonDetailPage'
import { LessonFormPage } from './pages/LessonFormPage'
import { LessonsPage } from './pages/LessonsPage'
import { LoginPage } from './pages/LoginPage'
import { ProgressFormPage } from './pages/ProgressFormPage'
import { ProgressPage } from './pages/ProgressPage'
import { SettingsPage } from './pages/SettingsPage'

function ProtectedApp() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  return <DataProvider><DataGate /></DataProvider>
}

function DataGate() {
  const { loading, error, refresh } = useData()
  if (loading) return <LoadingScreen />
  if (error) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#F7F6F1] px-5">
        <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-card">
          <h1 className="text-xl font-bold text-forest-950">Podaci nisu učitani</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">{error}</p>
          <Button className="mt-5" onClick={() => void refresh()}>Pokušaj ponovo</Button>
        </div>
      </div>
    )
  }
  return <AppShell />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedApp />}>
        <Route index element={<DashboardPage />} />
        <Route path="children" element={<ChildrenPage />} />
        <Route path="children/new" element={<ChildFormPage />} />
        <Route path="children/:id" element={<ChildProfilePage />} />
        <Route path="children/:id/edit" element={<ChildFormPage />} />
        <Route path="children/:id/progress/new" element={<ProgressFormPage />} />
        <Route path="lessons" element={<LessonsPage />} />
        <Route path="lessons/new" element={<LessonFormPage />} />
        <Route path="lessons/:id" element={<LessonDetailPage />} />
        <Route path="lessons/:id/edit" element={<LessonFormPage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="progress/new" element={<ProgressFormPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
