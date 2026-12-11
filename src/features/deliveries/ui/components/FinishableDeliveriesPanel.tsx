import { Box, FormControl, MenuItem, Select, Typography } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { formatDate } from "@/shared/lib/date/formatDate";
import { formatCurrency } from "@/shared/lib/format/currency";
import { phoneMask } from "@/shared/lib/masks";
import type { SortOrder } from "@/shared/lib/sortOrder";
import { COLORS } from "@/shared/theme/colors";
import {
  useSurfaceColors,
  useSurfaceInputSx,
} from "@/shared/theme/useSurfaceColors";
import ActionIconButton from "@/shared/ui/data-table/ActionIconButton";
import type { DataTableColumn } from "@/shared/ui/data-table/DataTable";
import IdChip from "@/shared/ui/data-table/IdChip";
import SurfaceFilter from "@/shared/ui/data-table/SurfaceFilter";
import SurfacePaginationFooter, {
  type PaginationProps,
} from "@/shared/ui/data-table/SurfacePaginationFooter";
import SurfacePanel from "@/shared/ui/data-table/SurfacePanel";
import SurfaceTable from "@/shared/ui/data-table/SurfaceTable";
import type { SelectOption } from "@/shared/ui/form/FormSelectField";
import SearchField from "@/shared/ui/form/SearchField";
import SortOrderSelect from "@/shared/ui/form/SortOrderSelect";
import {
  DELIVERY_STATUS_OPTIONS,
  deliveryStreetLine,
  isFinishedDelivery,
  type Delivery,
} from "../../domain/delivery";
import {
  ALL,
  type FinishableDeliveryFilters,
} from "../../domain/deliveryFilters";
import DeliveryStatusChip from "./DeliveryStatusChip";

interface FinishableDeliveriesPanelProps {
  deliveries: Delivery[];
  total: number;
  loading: boolean;
  error: string | null;
  filters: FinishableDeliveryFilters;
  sortOrder: SortOrder;
  onSortOrderChange: (sortOrder: SortOrder) => void;
  deliverymanOptions: SelectOption[];
  paginationProps: PaginationProps;
  onFiltersChange: (changes: Partial<FinishableDeliveryFilters>) => void;
  onSelect: (delivery: Delivery) => void;
}

const FinishableDeliveriesPanel = ({
  deliveries,
  total,
  loading,
  error,
  filters,
  sortOrder,
  onSortOrderChange,
  deliverymanOptions,
  paginationProps,
  onFiltersChange,
  onSelect,
}: FinishableDeliveriesPanelProps) => {
  const colors = useSurfaceColors();
  const inputSx = useSurfaceInputSx();
  const selectSx = { borderRadius: 2, bgcolor: colors.inputBg, fontSize: 13 };
  const bodySx = { color: colors.textBody };

  const columns: DataTableColumn<Delivery>[] = [
    { key: "id", header: "#", render: (d) => <IdChip id={d.id} /> },
    {
      key: "client",
      header: "Cliente",
      render: (d) => (
        <>
          <Typography
            sx={{ fontWeight: 600, fontSize: 13, color: colors.textPrimary }}
          >
            {d.client.name}
          </Typography>
          <Typography sx={{ fontSize: 11, color: colors.textSecondary }}>
            {phoneMask(d.client.phone)}
          </Typography>
        </>
      ),
    },
    {
      key: "deliveryman",
      header: "Entregador",
      render: (d) =>
        d.deliveryman
          ? `${d.deliveryman.name} ${d.deliveryman.lastName}`
          : "Não vinculado",
      cellSx: bodySx,
    },
    {
      key: "address",
      header: "Endereço",
      render: (d) => deliveryStreetLine(d.address),
      cellSx: bodySx,
    },
    {
      key: "neighborhood",
      header: "Bairro / Cidade",
      render: (d) => `${d.address.neighborhood} — ${d.address.city}`,
      cellSx: bodySx,
    },
    {
      key: "quantity",
      header: "Qtd.",
      render: (d) => d.quantity,
      cellSx: bodySx,
    },
    {
      key: "amount",
      header: "Valor",
      render: (d) => formatCurrency(d.amount),
      cellSx: { ...bodySx, whiteSpace: "nowrap" },
    },
    {
      key: "date",
      header: "Data",
      render: (d) => formatDate(d.createdAt),
      cellSx: { color: colors.textSecondary, whiteSpace: "nowrap" },
    },
    {
      key: "status",
      header: "Status",
      render: (d) => <DeliveryStatusChip status={d.status} />,
    },
    {
      key: "actions",
      header: "Ações",
      render: (d) =>
        isFinishedDelivery(d) ? null : (
          <Box onClick={(event) => event.stopPropagation()}>
            <ActionIconButton
              title="Finalizar entrega"
              onClick={() => onSelect(d)}
              color={COLORS.success}
              hoverColor="#059669"
              icon={
                <CheckCircleOutlineIcon
                  sx={{ fontSize: 18, color: COLORS.white }}
                />
              }
            />
          </Box>
        ),
    },
  ];

  const hasFilters =
    Boolean(filters.search.trim()) ||
    filters.status !== ALL ||
    filters.deliverymanId !== ALL;

  return (
    <SurfacePanel
      title="Pedidos para finalizar"
      loading={loading}
      error={error}
      loaderColor={COLORS.brand}
      filters={
        <>
          <SurfaceFilter label="Buscar pedido" minWidth={220}>
            <SearchField
              placeholder="Nome do cliente, entregador, ID, cidade..."
              value={filters.search}
              onChange={(search) => onFiltersChange({ search })}
              clearable
              sx={inputSx}
            />
          </SurfaceFilter>
          <SurfaceFilter label="Status do pedido" minWidth={180}>
            <FormControl size="small" fullWidth>
              <Select
                value={filters.status}
                onChange={(event) =>
                  onFiltersChange({
                    status: event.target
                      .value as FinishableDeliveryFilters["status"],
                  })
                }
                displayEmpty
                sx={selectSx}
              >
                <MenuItem value={ALL}>Todos</MenuItem>
                {DELIVERY_STATUS_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </SurfaceFilter>
          <SurfaceFilter label="Entregador" minWidth={220}>
            <FormControl size="small" fullWidth>
              <Select
                value={filters.deliverymanId}
                onChange={(event) =>
                  onFiltersChange({ deliverymanId: event.target.value })
                }
                displayEmpty
                sx={selectSx}
              >
                <MenuItem value={ALL}>Todos os entregadores</MenuItem>
                {deliverymanOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </SurfaceFilter>
          <SurfaceFilter label="Ordenar" minWidth={160}>
            <SortOrderSelect
              value={sortOrder}
              onChange={onSortOrderChange}
              fullWidth
              inputSx={selectSx}
            />
          </SurfaceFilter>
        </>
      }
    >
      <SurfaceTable
        columns={columns}
        rows={deliveries}
        getRowId={(d) => d.id}
        emptyMessage={
          hasFilters
            ? "Nenhum pedido encontrado para os filtros aplicados."
            : "Nenhum pedido encontrado no momento."
        }
        onRowClick={onSelect}
        isRowClickable={(d) => !isFinishedDelivery(d)}
      />
      <SurfacePaginationFooter
        total={total}
        paginationProps={paginationProps}
      />
    </SurfacePanel>
  );
};

export default FinishableDeliveriesPanel;
