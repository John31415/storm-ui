import { Card } from '../../components/Card'

export type HistoryItem = {
  id: number
  at: string
  model: string
  input: string
  result: string
  latency: string
  failed: boolean
}

export function History({ items }: { items: HistoryItem[] }) {
  return (
    <Card title="Historial de la sesión">
      {items.length === 0 ? (
        <p className="muted">Aún no hay peticiones en esta sesión.</p>
      ) : (
        <div className="table-wrap group__body">
          <table className="table">
            <thead>
              <tr>
                <th>Hora</th>
                <th>Modelo</th>
                <th>Entrada</th>
                <th>Resultado</th>
                <th className="num">Latencia</th>
              </tr>
            </thead>
            <tbody>
              {items.map((h) => (
                <tr key={h.id}>
                  <td>{h.at}</td>
                  <td>{h.model}</td>
                  <td><code>{h.input}</code></td>
                  <td>{h.failed ? <span style={{ color: 'var(--red)' }}>{h.result}</span> : h.result}</td>
                  <td className="num">{h.latency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
