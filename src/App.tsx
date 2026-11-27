import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { queryClient } from './api/queryClient'
import { PageHeader } from './components/PageHeader'
import { ToastProvider } from './components/Toast'
import { AppShell } from './layout/AppShell'
import DatasetsPage from './pages/datasets/DatasetsPage'
import ClusterPage from './pages/cluster/ClusterPage'
import InferencePage from './pages/inference/InferencePage'
import JobDetailPage from './pages/jobs/JobDetailPage'
import JobsPage from './pages/jobs/JobsPage'
import NewJobPage from './pages/jobs/NewJobPage'
import ModelDetailPage from './pages/models/ModelDetailPage'
import ModelsPage from './pages/models/ModelsPage'

// Páginas aún no implementadas (se irán sustituyendo por las reales).
const pending = [
  { path: '/', title: 'Resumen', description: 'Vista general del sistema.' },
]

function UnderConstruction({ title, description }: { title: string; description: string }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <div className="card-placeholder">En construcción.</div>
    </>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppShell />}>
              {pending.map((s) => (
                <Route
                  key={s.path}
                  path={s.path}
                  element={<UnderConstruction title={s.title} description={s.description} />}
                />
              ))}
              <Route path="/datasets" element={<DatasetsPage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/models" element={<ModelsPage />} />
              <Route path="/cluster" element={<ClusterPage />} />
              <Route path="/inference" element={<InferencePage />} />
              <Route path="/inference/:modelId" element={<InferencePage />} />
              <Route path="/models/:id" element={<ModelDetailPage />} />
              <Route path="/jobs/new" element={<NewJobPage />} />
              <Route path="/jobs/:id" element={<JobDetailPage />} />
              <Route
                path="*"
                element={<UnderConstruction title="No encontrado" description="El enlace es incorrecto." />}
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  )
}
