import { request } from './client'
import type {
  Dataset, DatasetCreate, InferenceRequest, InferenceResponse,
  InferenceStats, Job, JobCreate, Model, WorkerInfo, WorkerStatus,
} from './types'

type Sig = { signal?: AbortSignal }

export const api = {
  // Workers
  listWorkers: (status?: WorkerStatus, o: Sig = {}) =>
    request<WorkerInfo[]>(`/workers${status ? `?status=${status}` : ''}`, o),

  // Datasets
  listDatasets: (o: Sig = {}) => request<Dataset[]>('/datasets', o),
  getDataset: (id: string, o: Sig = {}) => request<Dataset>(`/datasets/${id}`, o),
  createDataset: (body: DatasetCreate) =>
    request<Dataset>('/datasets', { method: 'POST', body }),

  // Jobs
  listJobs: (o: Sig = {}) => request<Job[]>('/jobs', o),
  getJob: (id: string, o: Sig = {}) => request<Job>(`/jobs/${id}`, o),
  createJob: (body: JobCreate) => request<Job>('/jobs', { method: 'POST', body }),

  // Modelos
  listModels: (name?: string, o: Sig = {}) =>
    request<Model[]>(`/models${name ? `?name=${encodeURIComponent(name)}` : ''}`, o),
  getModel: (id: string, o: Sig = {}) => request<Model>(`/models/${id}`, o),
  deployModel: (id: string) => request<Model>(`/models/${id}/deploy`, { method: 'POST' }),

  // Inferencia
  predict: (modelId: string, body: InferenceRequest) =>
    request<InferenceResponse>(`/inference/${modelId}`, { method: 'POST', body }),
  inferenceStats: (o: Sig = {}) => request<InferenceStats>('/inference/stats', o),
}
