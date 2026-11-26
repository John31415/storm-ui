import { isUnreachable } from './errors'
import { useWorkers } from './queries'

export type ConnState = 'checking' | 'connected' | 'degraded' | 'offline'

export function useConnection(): { state: ConnState; lastOkAt: number | null } {
  const q = useWorkers()

  let state: ConnState = 'checking'
  if (q.isError && isUnreachable(q.error)) state = 'offline'
  else if (q.isError) state = 'degraded'
  else if (q.data) state = q.data.some((w) => w.status === 'ALIVE') ? 'connected' : 'degraded'

  return { state, lastOkAt: q.dataUpdatedAt || null }
}
