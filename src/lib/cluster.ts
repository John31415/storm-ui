import type { Job, WorkerInfo } from '../api/types'

export type WorkerGroup = { hostname: string; alive: WorkerInfo | null; deadCount: number }

export function groupWorkers(list: WorkerInfo[]): WorkerGroup[] {
  const map = new Map<string, WorkerGroup>()
  for (const w of list) {
    const g = map.get(w.hostname) ?? { hostname: w.hostname, alive: null, deadCount: 0 }
    if (w.status === 'ALIVE') g.alive = w
    else g.deadCount += 1
    map.set(w.hostname, g)
  }
  return [...map.values()].sort((a, b) => a.hostname.localeCompare(b.hostname))
}

export function aliveHostnames(list: WorkerInfo[]): Set<string> {
  return new Set(list.filter((w) => w.status === 'ALIVE').map((w) => w.hostname))
}

/** Trabajos completados por worker (solo los que registran `metrics.worker`). */
export function jobsPerWorker(jobs: Job[]): { worker: string; count: number }[] {
  const map = new Map<string, number>()
  for (const j of jobs) {
    const w = j.status === 'SUCCEEDED' ? j.metrics?.worker : null
    if (typeof w === 'string') map.set(w, (map.get(w) ?? 0) + 1)
  }
  return [...map.entries()].map(([worker, count]) => ({ worker, count })).sort((a, b) => a.worker.localeCompare(b.worker))
}
