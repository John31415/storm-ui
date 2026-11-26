import { useTheme } from './theme/useTheme'

const swatches = [
  'bg', 'surface', 'surface-2', 'text', 'text-2',
  'gold', 'accent', 'blue', 'red',
]

export default function App() {
  const { theme, toggleTheme } = useTheme()

  return (
    <main style={{ padding: 'var(--sp-6)', maxWidth: 900 }}>
      <h1>Prueba de tokens — STORM</h1>
      <p style={{ color: 'var(--text-2)' }}>
        Tema actual: <strong>{theme}</strong>. Año, señal, niño, canción,
        ¿qué tal? ¡Añadir! Entrenamiento, clúster, ejecución.
      </p>

      <button
        onClick={toggleTheme}
        style={{
          background: 'var(--accent)',
          color: 'var(--on-accent)',
          border: 'none',
          borderRadius: 'var(--r-sm)',
          minHeight: 'var(--control-h)',
          padding: '0 var(--sp-4)',
          cursor: 'pointer',
        }}
      >
        Cambiar tema
      </button>

      <h2 style={{ marginTop: 'var(--sp-6)' }}>Paleta</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)' }}>
        {swatches.map((name) => (
          <div key={name} style={{ width: 120 }}>
            <div
              style={{
                height: 48,
                background: `var(--${name})`,
                border: 'var(--border-w) solid var(--border)',
                borderRadius: 'var(--r-sm)',
              }}
            />
            <small style={{ color: 'var(--text-2)' }}>--{name}</small>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: 'var(--sp-6)' }}>Tipografía</h2>
      <p style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--fs-num)', margin: 0 }}>
        0,8123 · 1234567890 — Cinzel 600
      </p>
      {[300, 400, 500, 600].map((w) => (
        <p key={w} style={{ fontWeight: w, margin: 'var(--sp-1) 0' }}>
          Jost {w}: El veloz murciélago hindú comía feliz cardillo y kiwi.
        </p>
      ))}

      <h2 style={{ marginTop: 'var(--sp-6)' }}>Tarjeta</h2>
      <div
        style={{
          background: 'var(--surface)',
          border: 'var(--border-w) solid var(--border)',
          borderRadius: 'var(--r-card)',
          padding: 'var(--sp-4)',
        }}
      >
        Superficie principal.
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 'var(--r-sm)',
            padding: 'var(--sp-3)',
            marginTop: 'var(--sp-2)',
          }}
        >
          Superficie secundaria.
        </div>
      </div>
    </main>
  )
}
