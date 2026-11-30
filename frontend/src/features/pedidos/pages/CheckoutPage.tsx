import { Navigate, useNavigate } from 'react-router-dom'
import { handleApiError } from '@/shared/api/handleApiError'
import Card from '@/shared/ui/Card'
import { formatearPrecio } from '@/shared/utils/formato'
import { useCartStore } from '@/store/cartStore'
import CheckoutForm from '../components/CheckoutForm'
import { useCrearPedido } from '../hooks/usePedidos'
import type { CheckoutDatos } from '../types/pedido'

function CheckoutPage() {
  const navigate = useNavigate()
  const items = useCartStore((state) => state.items)
  const total = useCartStore((state) => state.total)
  const vaciar = useCartStore((state) => state.vaciar)
  const crearMutation = useCrearPedido()

  const handleConfirmar = async (datos: CheckoutDatos) => {
    const pedido = await crearMutation.mutateAsync({
      items: items.map(({ producto_id, cantidad }) => ({ producto_id, cantidad })),
      forma_pago: datos.forma_pago,
      direccion_entrega: datos.direccion_entrega,
      notas: datos.notas || undefined,
    })
    navigate('/mis-pedidos', { replace: true, state: { pedidoCreado: pedido.id } })
    vaciar()
  }

  if (items.length === 0 && !crearMutation.isSuccess) return <Navigate to="/carrito" replace />

  return (
    <section className="grid gap-6 md:grid-cols-[2fr_1fr]">
      <Card titulo="Datos de entrega">
        <CheckoutForm
          error={crearMutation.error ? handleApiError(crearMutation.error, 'No se pudo crear el pedido') : undefined}
          onSubmit={handleConfirmar}
        />
      </Card>
      <Card titulo="Resumen">
        <ul className="flex flex-col gap-2 text-sm">
          {items.map((item) => (
            <li key={item.producto_id} className="flex justify-between gap-2 text-slate-600">
              <span>{item.cantidad} × {item.nombre}</span>
              <span>{formatearPrecio(item.precio_unitario * item.cantidad)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 border-t border-slate-200 pt-3 text-right text-lg font-bold text-slate-800">
          {formatearPrecio(total())}
        </p>
      </Card>
    </section>
  )
}

export default CheckoutPage
