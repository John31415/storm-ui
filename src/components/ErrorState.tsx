import { userMessage } from '../api/errors'
import { Button } from './Button'

type Props = { error: unknown; onRetry?: () => void }

export function ErrorState({ error, onRetry }: Props) {
  return (
    <div className="state state--error" role="alert">
      <strong>No se pudieron cargar los datos</strong>
      <p>{userMessage(error)}</p>
      {onRetry && <Button onClick={onRetry}>Reintentar</Button>}
    </div>
  )
}
