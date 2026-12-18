import {
  Avatar,
  Box,
  FormControl,
  MenuItem,
  Pagination,
  Select,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import {
  DELIVERY_STATUS_OPTIONS,
  DeliveryStatusChip,
  deliveryDeliverymanName,
  type Delivery,
} from "@/features/deliveries";
import { formatCurrency } from "@/shared/lib/format/currency";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";
import ActionIconButton from "@/shared/ui/data-table/ActionIconButton";
import type { DataTableColumn } from "@/shared/ui/data-table/DataTable";
import IdChip from "@/shared/ui/data-table/IdChip";
import RowActions from "@/shared/ui/data-table/RowActions";
import SurfaceCard from "@/shared/ui/data-table/SurfaceCard";
import SurfaceTable from "@/shared/ui/data-table/SurfaceTable";
import {
  LIVE_FEED_PAGE_SIZE,
  initialsOf,
  type DeliveryStatusFilter,
} from "../../domain/dashboardMetrics";

const PAGINATION_LABELS: Record<string, string> = {
  first: "Primeira página",
  last: "Última página",
  next: "Próxima página",
  previous: "Página anterior",
};

const paginationItemLabel = (
  type: string,
  pageNumber: number | null,
  selected: boolean,
) => {
  if (type !== "page") return PAGINATION_LABELS[type] ?? "";
  return selected ? `Página ${pageNumber}` : `Ir para a página ${pageNumber}`;
};

interface LiveDeliveriesCardProps {
  deliveries: Delivery[];
  total: number;
  page: number;
  loading: boolean;
  status: DeliveryStatusFilter;
  onStatusChange: (status: DeliveryStatusFilter) => void;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onChat: () => void;
  onViewDetails: () => void;
}

const LiveDeliveriesCard = ({
  deliveries,
  total,
  page,
  loading,
  status,
  onStatusChange,
  onPageChange,
  onRefresh,
  onChat,
  onViewDetails,
}: LiveDeliveriesCardProps) => {
  const colors = useSurfaceColors();
  const pageCount = Math.max(1, Math.ceil(total / LIVE_FEED_PAGE_SIZE));
  const firstShown =
    deliveries.length === 0 ? 0 : (page - 1) * LIVE_FEED_PAGE_SIZE + 1;
  const lastShown = Math.min(page * LIVE_FEED_PAGE_SIZE, total);
  const secondarySx = { fontSize: 11, color: colors.textSecondary };

  const columns: DataTableColumn<Delivery>[] = [
    { key: "id", header: "#", render: (d) => <IdChip id={d.id} /> },
    {
      key: "client",
      header: "Cliente",
      render: (d) => (
        <Box minWidth={0}>
          <Typography
            noWrap
            sx={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary }}
          >
            {d.client.name}
          </Typography>
          <Typography noWrap sx={secondarySx}>
            {d.client.phone}
          </Typography>
        </Box>
      ),
    },
    {
      key: "address",
      header: "Destino",
      render: (d) => (
        <Box minWidth={0}>
          <Typography noWrap sx={{ fontSize: 13, color: colors.textBody }}>
            {d.address.street}, {d.address.numberHouse}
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
      render: (d) => {
        if (!d.deliveryman)
          return (
            <Typography sx={{ fontSize: 13, color: colors.textSecondary }}>
              Não atribuído
            </Typography>
          );
        const name = deliveryDeliverymanName(d.deliveryman);
        return (
          <Stack direction="row" spacing={0.75} alignItems="center">
            <Avatar
              sx={{
                width: 24,
                height: 24,
                fontSize: 11,
                bgcolor: colors.isDark
                  ? "rgba(67,97,238,0.24)"
                  : COLORS.brandSoft,
                color: colors.isDark ? "#C7D2FE" : COLORS.brand,
              }}
            >
              {initialsOf(name).toUpperCase()}
            </Avatar>
            <Typography noWrap sx={{ fontSize: 13, color: colors.textBody }}>
              {name}
            </Typography>
          </Stack>
        );
      },
    },
    {
      key: "amount",
      header: "Valor",
      render: (d) => formatCurrency(d.amount),
      cellSx: { fontWeight: 600, color: colors.textBody, whiteSpace: "nowrap" },
    },
    {
      key: "status",
      header: "Status",
      render: (d) => <DeliveryStatusChip status={d.status} />,
    },
    {
      key: "actions",
      header: "Ações",
      render: () => (
        <RowActions onView={onViewDetails}>
          <ActionIconButton
            title="Conversar"
            onClick={onChat}
            icon={<ChatBubbleOutlineRoundedIcon sx={{ fontSize: 18 }} />}
          />
        </RowActions>
      ),
    },
  ];

  return (
    <SurfaceCard
      title="Últimas entregas"
      description="Pedidos atualizados em tempo real, com status e entregador"
      actions={
        <>
          <FormControl size="small">
            <Select
              value={status}
              inputProps={{ "aria-label": "Filtrar por status" }}
              onChange={(event) =>
                onStatusChange(event.target.value as DeliveryStatusFilter)
              }
              sx={{
                minWidth: 180,
                borderRadius: 2,
                bgcolor: colors.inputBg,
                fontSize: 13,
              }}
            >
              <MenuItem value="all">Todos os status</MenuItem>
              {DELIVERY_STATUS_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <ActionIconButton
            title="Atualizar"
            onClick={onRefresh}
            disabled={loading}
            icon={<RefreshRoundedIcon sx={{ fontSize: 18 }} />}
          />
        </>
      }
    >
      {loading ? (
        <Stack spacing={1} px={3} py={2.5}>
          {Array.from({ length: LIVE_FEED_PAGE_SIZE }).map((_, index) => (
            <Skeleton key={index} variant="rounded" height={36} />
          ))}
        </Stack>
      ) : (
        <SurfaceTable
          columns={columns}
          rows={deliveries}
          getRowId={(d) => d.id}
          emptyMessage="Nenhum pedido encontrado para o filtro selecionado."
        />
      )}

      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems="center"
        gap={1}
        px={3}
        py={1.5}
        sx={{ borderTop: `1px solid ${colors.border}` }}
      >
        <Typography sx={{ fontSize: 13, color: colors.textSecondary }}>
          Mostrando {firstShown} a {lastShown} de {total} pedidos
        </Typography>
        <Pagination
          count={pageCount}
          page={page}
          onChange={(_, pageNumber) => onPageChange(pageNumber)}
          getItemAriaLabel={paginationItemLabel}
          size="small"
          shape="rounded"
          color="primary"
        />
      </Stack>
    </SurfaceCard>
  );
};

export default LiveDeliveriesCard;
