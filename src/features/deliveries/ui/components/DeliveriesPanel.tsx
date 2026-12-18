import {
  Avatar,
  Box,
  FormControl,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { formatDateTime } from "@/shared/lib/date/formatDate";
import { formatCurrency } from "@/shared/lib/format/currency";
import type { SortOrder } from "@/shared/lib/sortOrder";
import { COLORS } from "@/shared/theme/colors";
import {
  useSurfaceColors,
  useSurfaceInputSx,
} from "@/shared/theme/useSurfaceColors";
import CreateButton from "@/shared/ui/CreateButton";
import ActionIconButton from "@/shared/ui/data-table/ActionIconButton";
import type { DataTableColumn } from "@/shared/ui/data-table/DataTable";
import IdChip from "@/shared/ui/data-table/IdChip";
import RowActions from "@/shared/ui/data-table/RowActions";
import SurfaceFilter from "@/shared/ui/data-table/SurfaceFilter";
import SurfacePaginationFooter, {
  type PaginationProps,
} from "@/shared/ui/data-table/SurfacePaginationFooter";
import SurfacePanel from "@/shared/ui/data-table/SurfacePanel";
import SurfaceTable from "@/shared/ui/data-table/SurfaceTable";
import SearchField from "@/shared/ui/form/SearchField";
import SortOrderSelect from "@/shared/ui/form/SortOrderSelect";
import {
  deliveryStreetLine,
  isOpenDelivery,
  type Delivery,
  type DeliveryDeliveryman,
} from "../../domain/delivery";
import {
  ALL,
  type DeliveryListFilters,
  type DeliveryProgressFilter,
  type NamedOption,
} from "../../domain/deliveryFilters";
import DeliveryStatusChip from "./DeliveryStatusChip";

const PROGRESS_OPTIONS: { value: DeliveryProgressFilter; label: string }[] = [
  { value: ALL, label: "Todos" },
  { value: "active", label: "Em andamento" },
  { value: "finished", label: "Finalizados" },
  { value: "canceled", label: "Cancelados" },
];

const initials = ({ name, lastName }: DeliveryDeliveryman) =>
  `${name.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

const hasActiveFilters = (filters: DeliveryListFilters) =>
  Boolean(filters.search.trim()) ||
  filters.progress !== ALL ||
  filters.deliverymanId !== ALL ||
  filters.city !== ALL ||
  filters.neighborhood !== ALL;

interface DeliveriesPanelProps {
  deliveries: Delivery[];
  total: number;
  loading: boolean;
  error: string | null;
  filters: DeliveryListFilters;
  progressCounts: Record<DeliveryProgressFilter, number>;
  deliverymen: NamedOption[];
  cities: string[];
  neighborhoods: string[];
  sortOrder: SortOrder;
  paginationProps: PaginationProps;
  onFiltersChange: (changes: Partial<DeliveryListFilters>) => void;
  onSortOrderChange: (sortOrder: SortOrder) => void;
  onCreate: () => void;
  onView: (delivery: Delivery) => void;
  onFinish: (delivery: Delivery) => void;
  onCancel?: (delivery: Delivery) => void;
}

const DeliveriesPanel = ({
  deliveries,
  total,
  loading,
  error,
  filters,
  progressCounts,
  deliverymen,
  cities,
  neighborhoods,
  sortOrder,
  paginationProps,
  onFiltersChange,
  onSortOrderChange,
  onCreate,
  onView,
  onFinish,
  onCancel,
}: DeliveriesPanelProps) => {
  const colors = useSurfaceColors();
  const inputSx = useSurfaceInputSx();
  const selectSx = { borderRadius: 2, bgcolor: colors.inputBg, fontSize: 13 };
  const bodySx = { color: colors.textBody, whiteSpace: "nowrap" };
  const secondarySx = { fontSize: 11, color: colors.textSecondary };

  const columns: DataTableColumn<Delivery>[] = [
    { key: "id", header: "#", render: (d) => <IdChip id={d.id} /> },
    {
      key: "client",
      header: "Cliente",
      render: (d) => (
        <Typography
          noWrap
          sx={{ fontWeight: 600, fontSize: 13, color: colors.textPrimary }}
        >
          {d.client.name}
        </Typography>
      ),
    },
    {
      key: "address",
      header: "Destino",
      render: (d) => (
        <Box minWidth={0}>
          <Typography noWrap sx={{ fontSize: 13, color: colors.textBody }}>
            {deliveryStreetLine(d.address)}
          </Typography>
          <Typography noWrap sx={secondarySx}>
            {d.address.neighborhood} - {d.address.city}
          </Typography>
        </Box>
      ),
    },
    {
      key: "deliveryman",
      header: "Entregador",
      render: (d) =>
        d.deliveryman ? (
          <Stack direction="row" spacing={0.75} alignItems="center">
            <Avatar
              sx={{
                width: 24,
                height: 24,
                fontSize: 11,
                bgcolor: COLORS.brandSoft,
                color: COLORS.brand,
              }}
            >
              {initials(d.deliveryman)}
            </Avatar>
            <Typography noWrap sx={{ fontSize: 13, color: colors.textBody }}>
              {d.deliveryman.name} {d.deliveryman.lastName}
            </Typography>
          </Stack>
        ) : (
          <Typography sx={{ fontSize: 13, color: colors.textSecondary }}>
            Não atribuído
          </Typography>
        ),
    },
    {
      key: "amount",
      header: "Valor",
      render: (d) => formatCurrency(d.amount),
      cellSx: { ...bodySx, fontWeight: 600 },
    },
    {
      key: "receivedAt",
      header: "Recebido em",
      render: (d) => formatDateTime(d.receivedAt ?? d.createdAt),
      cellSx: bodySx,
    },
    {
      key: "status",
      header: "Status",
      render: (d) => <DeliveryStatusChip status={d.status} />,
    },
    {
      key: "actions",
      header: "Ações",
      render: (d) => (
        <Box onClick={(event) => event.stopPropagation()}>
          <RowActions onView={() => onView(d)}>
            {isOpenDelivery(d) && (
              <ActionIconButton
                title="Finalizar entrega"
                onClick={() => onFinish(d)}
                color={COLORS.success}
                hoverColor="#059669"
                icon={
                  <CheckCircleOutlineIcon
                    sx={{ fontSize: 18, color: COLORS.white }}
                  />
                }
              />
            )}
            {onCancel && isOpenDelivery(d) && (
              <ActionIconButton
                title="Cancelar pedido"
                onClick={() => onCancel(d)}
                color={COLORS.danger}
                hoverColor={COLORS.danger}
                icon={
                  <CancelOutlinedIcon
                    sx={{ fontSize: 18, color: COLORS.white }}
                  />
                }
              />
            )}
          </RowActions>
        </Box>
      ),
    },
  ];

  return (
    <SurfacePanel
      title="Pedidos de entrega"
      loading={loading}
      error={error}
      loaderColor={COLORS.brand}
      actions={<CreateButton onClick={onCreate}>Novo pedido</CreateButton>}
      filters={
        <>
          <SurfaceFilter label="Buscar pedido" minWidth={220}>
            <SearchField
              placeholder="ID, cliente ou endereço"
              value={filters.search}
              onChange={(search) => onFiltersChange({ search })}
              clearable
              sx={inputSx}
            />
          </SurfaceFilter>
          <SurfaceFilter label="Situação" minWidth={170}>
            <FormControl size="small" fullWidth>
              <Select
                value={filters.progress}
                onChange={(e) =>
                  onFiltersChange({
                    progress: e.target.value as DeliveryProgressFilter,
                  })
                }
                sx={selectSx}
              >
                {PROGRESS_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label} ({progressCounts[option.value]})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </SurfaceFilter>
          <SurfaceFilter label="Entregador" minWidth={180}>
            <FormControl size="small" fullWidth>
              <Select
                value={filters.deliverymanId}
                onChange={(e) =>
                  onFiltersChange({ deliverymanId: e.target.value })
                }
                sx={selectSx}
              >
                <MenuItem value={ALL}>Todos os entregadores</MenuItem>
                {deliverymen.map((deliveryman) => (
                  <MenuItem key={deliveryman.id} value={String(deliveryman.id)}>
                    {deliveryman.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </SurfaceFilter>
          <SurfaceFilter label="Cidade" minWidth={160}>
            <FormControl size="small" fullWidth>
              <Select
                value={filters.city}
                onChange={(e) => onFiltersChange({ city: e.target.value })}
                sx={selectSx}
              >
                <MenuItem value={ALL}>Todas as cidades</MenuItem>
                {cities.map((city) => (
                  <MenuItem key={city} value={city}>
                    {city}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </SurfaceFilter>
          <SurfaceFilter label="Bairro" minWidth={160}>
            <FormControl size="small" fullWidth>
              <Select
                value={filters.neighborhood}
                onChange={(e) =>
                  onFiltersChange({ neighborhood: e.target.value })
                }
                sx={selectSx}
              >
                <MenuItem value={ALL}>Todos os bairros</MenuItem>
                {neighborhoods.map((neighborhood) => (
                  <MenuItem key={neighborhood} value={neighborhood}>
                    {neighborhood}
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
        onRowClick={onView}
        emptyMessage={
          hasActiveFilters(filters)
            ? "Nenhum pedido encontrado para os filtros aplicados."
            : "Nenhum pedido cadastrado."
        }
      />
      <SurfacePaginationFooter
        total={total}
        paginationProps={paginationProps}
      />
    </SurfacePanel>
  );
};

export default DeliveriesPanel;
