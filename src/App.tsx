import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { queryClient } from './api/queryClient'
import { ToastProvider } from './components/Toast'
import { PageHeader } from './components/PageHeader'
import { AppShell } from './layout/AppShell'
import DatasetsPage from './pages/datasets/DatasetsPage'

const sections = [
  { path: '/', title: 'Resumen', description: 'Vista general del sistema.' },
  { path: '/datasets', title: 'Datasets', description: 'Registro y consulta de datasets.' },
  { path: '/jobs', title: 'Entrenamientos', description: 'Jobs de entrenamiento y su estado.' },
  { path: '/models', title: 'Modelos', description: 'Versiones de modelos y despliegue.' },
  { path: '/inference', title: 'Inferencia', description: 'Pruebas de predicción y estadísticas.' },
  { path: '/cluster', title: 'Clúster', description: 'Workers y reparto de la carga.' },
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
          {sections.filter((s) => s.path !== '/datasets').map((s) => (
            <Route
              key={s.path}
              path={s.path}
              element={<UnderConstruction title={s.title} description={s.description} />}
            />
          ))}
          <Route path="/datasets" element={<DatasetsPage />} />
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
