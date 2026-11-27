import { useEffect, useRef } from 'react'
import { Button } from '../../components/Button'
import { Icon } from '../../components/Icon'

type Props = {
  open: boolean
  rollback: boolean
  pending: boolean
  onConfirm: () => void
  onClose: () => void
}

export function DeployDialog({ open, rollback, pending, onConfirm, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="deploy-title"
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
    >
      <div className="dialog__head">
        <h2 id="deploy-title">{rollback ? 'Volver a esta versión' : 'Desplegar esta versión'}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar diálogo">
          <Icon name="close" size={18} />
        </button>
      </div>
      <div className="dialog__body">
        <p className="dialog__help">
          Esta versión pasará a ser la que sirve inferencia; la activa actual dejará de estarlo
          (los artefactos no se borran).
        </p>
        {rollback && (
          <div className="notice">Es una versión anterior: se trata de un rollback.</div>
        )}
      </div>
      <div className="dialog__foot">
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="primary" onClick={onConfirm} disabled={pending}>
          {pending ? 'Desplegando…' : 'Confirmar'}
        </Button>
      </div>
    </dialog>
  )
}
