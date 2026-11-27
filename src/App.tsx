import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { queryClient } from './api/queryClient'
import { PageHeader } from './components/PageHeader'
import { ToastProvider } from './components/Toast'
import { AppShell } from './layout/AppShell'
import DatasetsPage from './pages/datasets/DatasetsPage'
import OverviewPage from './pages/overview/OverviewPage'
import ClusterPage from './pages/cluster/ClusterPage'
import InferencePage from './pages/inference/InferencePage'
import JobDetailPage from './pages/jobs/JobDetailPage'
import JobsPage from './pages/jobs/JobsPage'
import NewJobPage from './pages/jobs/NewJobPage'
import ModelDetailPage from './pages/models/ModelDetailPage'
import ModelsPage from './pages/models/ModelsPage'

function NotFound() {
  return (
    <>
      <PageHeader title="No encontrado" description="El enlace es incorrecto." />
      <div className="card-placeholder">La página que buscas no existe.</div>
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
              <Route path="/" element={<OverviewPage />} />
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
                element={<NotFound />}
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  )
}
