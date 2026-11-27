import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useCreateDataset } from '../../api/queries'
import { ApiError, userMessage } from '../../api/errors'
import { Button } from '../../components/Button'
import { Field } from '../../components/Field'
import { Icon } from '../../components/Icon'
import { useToast } from '../../components/Toast'
import { DATASET_SHORTCUTS } from '../../lib/datasetShortcuts'
import { validateDatasetForm, type DatasetFormErrors } from '../../lib/validation'

type Props = { open: boolean; onClose: () => void }

const NAME_CODES = new Set(['dataset_already_exists'])
const PATH_CODES = new Set(['dataset_file_not_found', 'invalid_dataset_path', 'unsupported_dataset_format'])

export function RegisterDatasetDialog({ open, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState('')
  const [path, setPath] = useState('')
  const [errors, setErrors] = useState<DatasetFormErrors>({})
  const create = useCreateDataset()
  const notify = useToast()

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  function reset() {
    setName('')
    setPath('')
    setErrors({})
    create.reset()
  }

  function applyShortcut(n: string, p: string) {
    setName(n)
    setPath(p)
    setErrors({})
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const local = validateDatasetForm(name, path)
    setErrors(local)
    if (local.name || local.path) return

    create.mutate(
      { name: name.trim(), path: path.trim() },
      {
        onSuccess: (d) => {
          notify('success', `Dataset «${d.name}» registrado.`)
          reset()
          onClose()
        },
        onError: (err) => {
          const code = err instanceof ApiError ? err.code : null
          if (code && NAME_CODES.has(code)) setErrors({ name: userMessage(err) })
          else if (code && PATH_CODES.has(code)) setErrors({ path: userMessage(err) })
          else notify('error', userMessage(err))
        },
      },
    )
  }

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="register-title"
      onClose={() => { reset(); onClose() }}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
    >
      <form onSubmit={onSubmit} noValidate>
        <div className="dialog__head">
          <h2 id="register-title">Registrar dataset</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar diálogo">
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="dialog__body">
          <p className="dialog__help">
            El archivo debe estar <strong>ya presente en el servidor</strong>: aquí no se sube,
            solo se registra su ruta.
          </p>

          <div>
            <span className="field__hint">Atajos</span>
            <div className="chips">
              {DATASET_SHORTCUTS.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  className="chip"
                  onClick={() => applyShortcut(s.name, s.path)}
                  title={s.hint}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <Field label="Nombre" error={errors.name}>
            {(c) => (
              <input {...c} className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
            )}
          </Field>

          <Field
            label="Ruta relativa en el servidor"
            hint="Relativa a la carpeta de datasets. Ejemplo: auto-mpg/auto-mpg.csv"
            error={errors.path}
          >
            {(c) => (
              <input {...c} className="input" value={path} onChange={(e) => setPath(e.target.value)} autoComplete="off" />
            )}
          </Field>
        </div>

        <div className="dialog__foot">
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={create.isPending}>
            {create.isPending ? 'Registrando…' : 'Registrar'}
          </Button>
        </div>
      </form>
    </dialog>
  )
}
