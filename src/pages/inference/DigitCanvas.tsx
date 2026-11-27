import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { CANVAS_SIZE } from '../../lib/inference'

export type DigitCanvasHandle = { getGrid: () => Uint8Array; clear: () => void }

const BRUSHES = [
  { label: 'Fino', radius: 0.7 },
  { label: 'Medio', radius: 1.2 },
  { label: 'Grueso', radius: 1.8 },
] as const

const N = CANVAS_SIZE

export const DigitCanvas = forwardRef<DigitCanvasHandle, { onChange?: () => void }>(
  function DigitCanvas({ onChange }, handle) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const grid = useRef(new Uint8Array(N * N))
    const last = useRef<{ x: number; y: number } | null>(null)
    const [brush, setBrush] = useState(1)

    const render = useCallback(() => {
      const ctx = canvasRef.current?.getContext('2d')
      if (!ctx) return
      const img = ctx.createImageData(N, N)
      for (let i = 0; i < N * N; i++) {
        const v = grid.current[i]
        img.data[i * 4] = v
        img.data[i * 4 + 1] = v
        img.data[i * 4 + 2] = v
        img.data[i * 4 + 3] = 255
      }
      ctx.putImageData(img, 0, 0)
    }, [])

    useEffect(render, [render])

    useImperativeHandle(handle, () => ({
      getGrid: () => grid.current,
      clear: () => {
        grid.current.fill(0)
        render()
        onChange?.()
      },
    }), [render, onChange])

    function stamp(cx: number, cy: number) {
      const r = BRUSHES[brush].radius
      for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(N - 1, Math.ceil(cy + r)); y++) {
        for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(N - 1, Math.ceil(cx + r)); x++) {
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy)
          if (d <= r + 0.5) {
            const v = Math.round(255 * Math.max(0, 1 - Math.max(0, d - 0.5) / r))
            const i = y * N + x
            if (v > grid.current[i]) grid.current[i] = v
          }
        }
      }
    }

    function pos(e: React.PointerEvent<HTMLCanvasElement>) {
      const rect = e.currentTarget.getBoundingClientRect()
      return { x: ((e.clientX - rect.left) / rect.width) * N, y: ((e.clientY - rect.top) / rect.height) * N }
    }

    function draw(e: React.PointerEvent<HTMLCanvasElement>) {
      if (!last.current) return
      const p = pos(e)
      const steps = Math.max(1, Math.ceil(Math.hypot(p.x - last.current.x, p.y - last.current.y) * 2))
      for (let s = 1; s <= steps; s++) {
        stamp(
          last.current.x + ((p.x - last.current.x) * s) / steps,
          last.current.y + ((p.y - last.current.y) * s) / steps,
        )
      }
      last.current = p
      render()
      onChange?.()
    }

    return (
      <div className="digit">
        <canvas
          ref={canvasRef}
          width={N}
          height={N}
          className="digit__canvas"
          aria-label="Lienzo para dibujar un dígito"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            last.current = pos(e)
            stamp(last.current.x, last.current.y)
            render()
            onChange?.()
          }}
          onPointerMove={draw}
          onPointerUp={() => { last.current = null }}
          onPointerCancel={() => { last.current = null }}
        />
        <div className="digit__tools">
          <div className="seg" role="group" aria-label="Grosor del pincel">
            {BRUSHES.map((b, i) => (
              <button
                key={b.label}
                type="button"
                className={`seg__btn${i === brush ? ' seg__btn--active' : ''}`}
                aria-pressed={i === brush}
                onClick={() => setBrush(i)}
              >
                {b.label}
              </button>
            ))}
          </div>
          <Button onClick={() => (handle as React.RefObject<DigitCanvasHandle>).current?.clear()}>
            Borrar
          </Button>
        </div>
      </div>
    )
  },
)
