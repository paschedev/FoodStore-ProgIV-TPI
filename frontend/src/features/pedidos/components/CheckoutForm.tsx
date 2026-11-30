import { useForm } from '@tanstack/react-form'
import Button from '@/shared/ui/Button'
import Input from '@/shared/ui/Input'
import type { CheckoutDatos } from '../types/pedido'

type Props = {
  error?: string
  onSubmit: (datos: CheckoutDatos) => Promise<void>
}

const valoresIniciales: CheckoutDatos = {
  direccion_entrega: '',
  forma_pago: 'EFECTIVO',
  notas: '',
}

function CheckoutForm({ error, onSubmit }: Props) {
  const form = useForm({
    defaultValues: valoresIniciales,
    onSubmit: ({ value }) =>
      onSubmit({
        ...value,
        direccion_entrega: value.direccion_entrega.trim(),
        notas: value.notas.trim(),
      }),
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit().catch(() => undefined)
      }}
      className="flex flex-col gap-4"
    >
      <form.Field
        name="direccion_entrega"
        validators={{
          onChange: ({ value }) => {
            const largo = value.trim().length
            if (largo < 5) return 'La dirección debe tener al menos 5 caracteres'
            if (largo > 200) return 'La dirección no puede superar los 200 caracteres'
            return undefined
          },
        }}
      >
        {(field) => (
          <Input
            id="direccion_entrega"
            label="Dirección de entrega"
            placeholder="Calle, número, piso..."
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            errores={field.state.meta.errors}
          />
        )}
      </form.Field>
      <form.Field name="forma_pago">
        {(field) => (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm text-slate-600">Forma de pago</legend>
            {(['EFECTIVO', 'TRANSFERENCIA'] as const).map((opcion) => (
              <label key={opcion} className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="radio"
                  name="forma_pago"
                  value={opcion}
                  checked={field.state.value === opcion}
                  onChange={() => field.handleChange(opcion)}
                />
                {opcion === 'EFECTIVO' ? 'Efectivo' : 'Transferencia'}
              </label>
            ))}
          </fieldset>
        )}
      </form.Field>
      <form.Field
        name="notas"
        validators={{
          onChange: ({ value }) => (value.length > 500 ? 'Las notas no pueden superar los 500 caracteres' : undefined),
        }}
      >
        {(field) => (
          <div className="flex flex-col gap-1">
            <label htmlFor="notas" className="text-sm text-slate-600">Notas (opcional)</label>
            <textarea
              id="notas"
              rows={3}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 focus:border-blue-600 focus:outline-none"
            />
            {field.state.meta.errors.filter(Boolean).map((mensaje) => (
              <p key={mensaje} className="text-xs text-red-600">{mensaje}</p>
            ))}
          </div>
        )}
      </form.Field>
      {error && <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
        {([canSubmit, isSubmitting]) => (
          <Button type="submit" disabled={!canSubmit || isSubmitting}>
            {isSubmitting ? 'Enviando pedido...' : 'Confirmar pedido'}
          </Button>
        )}
      </form.Subscribe>
    </form>
  )
}

export default CheckoutForm
