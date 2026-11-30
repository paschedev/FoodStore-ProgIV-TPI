import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
  type OnChangeFn,
  type PaginationState,
} from '@tanstack/react-table'
import Tabla from '@/shared/components/Tabla'
import BadgeEstado from '@/shared/ui/BadgeEstado'
import Button from '@/shared/ui/Button'
import { formatearFecha, formatearPrecio } from '@/shared/utils/formato'
import { TRANSICIONES, type EstadoPedido, type Pedido } from '../types/pedido'

type Props = {
  pedidos: Pedido[]
  total: number
  pagination: PaginationState
  onPaginationChange: OnChangeFn<PaginationState>
  deshabilitado: boolean
  onVer: (pedido: Pedido) => void
  onCambiarEstado: (pedido: Pedido, estado: EstadoPedido) => void
}

const columnHelper = createColumnHelper<Pedido>()

const columnas = [
  columnHelper.accessor('id', { header: 'Número', enableSorting: false }),
  columnHelper.accessor('usuario_id', { header: 'Cliente', enableSorting: false, cell: (info) => `Usuario #${info.getValue()}` }),
  columnHelper.accessor('created_at', { header: 'Fecha', enableSorting: false, cell: (info) => formatearFecha(info.getValue()) }),
  columnHelper.accessor('estado', { header: 'Estado', enableSorting: false, cell: (info) => <BadgeEstado estado={info.getValue()} /> }),
  columnHelper.accessor('total', { header: 'Total', enableSorting: false, cell: (info) => formatearPrecio(info.getValue()) }),
]

const textoAccion: Record<EstadoPedido, string> = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'Preparar',
  ENTREGADO: 'Entregar',
  CANCELADO: 'Cancelar',
}

// Los pedidos se paginan en el servidor: la tabla solo muestra la página recibida
function PedidosTabla({ pedidos, total, pagination, onPaginationChange, deshabilitado, onVer, onCambiarEstado }: Props) {
  const table = useReactTable({
    data: pedidos,
    columns: columnas,
    state: { pagination },
    onPaginationChange,
    manualPagination: true,
    rowCount: total,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <Tabla
      table={table}
      acciones={(pedido) => (
        <>
          <Button variante="secondary" onClick={() => onVer(pedido)}>Ver</Button>
          {TRANSICIONES[pedido.estado].map((siguiente) => (
            <Button
              key={siguiente}
              variante={siguiente === 'CANCELADO' ? 'danger' : 'primary'}
              onClick={() => onCambiarEstado(pedido, siguiente)}
              disabled={deshabilitado}
            >
              {textoAccion[siguiente]}
            </Button>
          ))}
        </>
      )}
    />
  )
}

export default PedidosTabla
