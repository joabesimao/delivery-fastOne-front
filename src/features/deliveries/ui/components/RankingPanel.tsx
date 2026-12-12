import {
  Avatar,
  Box,
  Button,
  FormControl,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import { COLORS } from "@/shared/theme/colors";
import {
  useSurfaceColors,
  useSurfaceInputSx,
} from "@/shared/theme/useSurfaceColors";
import type { DataTableColumn } from "@/shared/ui/data-table/DataTable";
import SurfaceFilter from "@/shared/ui/data-table/SurfaceFilter";
import SurfacePaginationFooter from "@/shared/ui/data-table/SurfacePaginationFooter";
import SurfacePanel from "@/shared/ui/data-table/SurfacePanel";
import SurfaceTable from "@/shared/ui/data-table/SurfaceTable";
import { initialsOf } from "../../domain/deliveryReport";
import {
  RANKING_STATUS_OPTIONS,
  type RankingFilters,
  type RankingItem,
  type RankingPage,
  type RankingStatusFilter,
} from "../../domain/deliverymanRanking";

interface RankedItem extends RankingItem {
  position: number;
}

interface RankingPanelProps {
  filters: RankingFilters;
  ranking: RankingPage | undefined;
  pageSize: number;
  loading: boolean;
  exporting: boolean;
  error: string | null;
  canSubmit: boolean;
  canExport: boolean;
  onFiltersChange: (changes: Partial<RankingFilters>) => void;
  onApply: () => void;
  onExport: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

const RankingPanel = ({
  filters,
  ranking,
  pageSize,
  loading,
  exporting,
  error,
  canSubmit,
  canExport,
  onFiltersChange,
  onApply,
  onExport,
  onPageChange,
  onPageSizeChange,
}: RankingPanelProps) => {
  const colors = useSurfaceColors();
  const inputSx = useSurfaceInputSx();
  const selectSx = {
    borderRadius: 2,
    bgcolor: colors.inputBg,
    fontSize: 13,
    height: 40,
  };

  const firstPosition = ((ranking?.page ?? 1) - 1) * pageSize + 1;
  const rows: RankedItem[] = (ranking?.items ?? []).map((item, index) => ({
    ...item,
    position: firstPosition + index,
  }));

  const columns: DataTableColumn<RankedItem>[] = [
    {
      key: "position",
      header: "Posição",
      render: (item) => `${item.position}º`,
      cellSx: {
        width: 96,
        fontWeight: 600,
        color: colors.textSecondary,
        fontVariantNumeric: "tabular-nums",
      },
    },
    {
      key: "deliveryman",
      header: "Entregador",
      render: (item) => (
        <Stack direction="row" spacing={1} alignItems="center">
          <Avatar
            sx={{
              width: 28,
              height: 28,
              fontSize: 12,
              bgcolor: colors.isDark
                ? "rgba(67,97,238,0.24)"
                : COLORS.brandSoft,
              color: colors.isDark ? "#C7D2FE" : COLORS.brand,
            }}
          >
            {initialsOf(item.deliverymanName)}
          </Avatar>
          <Typography
            noWrap
            sx={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary }}
          >
            {item.deliverymanName}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "total",
      header: "Entregas",
      render: (item) => item.totalDeliveries,
      cellSx: {
        width: 120,
        fontWeight: 700,
        color: colors.textPrimary,
        fontVariantNumeric: "tabular-nums",
      },
    },
  ];

  return (
    <SurfacePanel
      title="Ranking de entregadores"
      description="Entregadores com mais entregas no período"
      loading={loading}
      error={error}
      loaderColor={COLORS.brand}
      actions={
        <Button
          variant="outlined"
          startIcon={<FileDownloadOutlinedIcon />}
          onClick={onExport}
          disabled={exporting || loading || !canExport}
        >
          {exporting ? "Exportando..." : "Exportar CSV"}
        </Button>
      }
      filters={
        <>
          <SurfaceFilter
            label="Data inicial"
            minWidth={160}
            htmlFor="ranking-start-date"
          >
            <TextField
              id="ranking-start-date"
              type="date"
              size="small"
              value={filters.startDate}
              onChange={(e) => onFiltersChange({ startDate: e.target.value })}
              sx={inputSx}
            />
          </SurfaceFilter>
          <SurfaceFilter
            label="Data final"
            minWidth={160}
            htmlFor="ranking-end-date"
          >
            <TextField
              id="ranking-end-date"
              type="date"
              size="small"
              value={filters.endDate}
              onChange={(e) => onFiltersChange({ endDate: e.target.value })}
              sx={inputSx}
            />
          </SurfaceFilter>
          <SurfaceFilter label="Status" minWidth={160}>
            <FormControl size="small" fullWidth>
              <Select
                value={filters.status}
                inputProps={{ "aria-label": "Status" }}
                onChange={(e) =>
                  onFiltersChange({
                    status: e.target.value as RankingStatusFilter,
                  })
                }
                sx={selectSx}
              >
                {RANKING_STATUS_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </SurfaceFilter>
          <Box display="flex" alignItems="flex-end">
            <Button
              variant="contained"
              onClick={onApply}
              disabled={loading || !canSubmit}
              sx={{ height: 40 }}
            >
              Atualizar ranking
            </Button>
          </Box>
        </>
      }
    >
      {ranking && (
        <>
          <Typography
            sx={{ px: 3, pb: 1.5, fontSize: 13, color: colors.textSecondary }}
          >
            Total de entregas no período:{" "}
            <Box component="strong" sx={{ color: colors.textPrimary }}>
              {ranking.totalDeliveries}
            </Box>
          </Typography>
          <SurfaceTable
            columns={columns}
            rows={rows}
            getRowId={(item) => item.deliverymanId}
            emptyMessage="Nenhuma entrega encontrada no período."
          />
          <SurfacePaginationFooter
            total={ranking.totalItems}
            paginationProps={{
              count: ranking.totalItems,
              page: Math.max(ranking.page - 1, 0),
              rowsPerPage: pageSize,
              onPageChange: (_, page) => onPageChange(page + 1),
              onRowsPerPageChange: (e) =>
                onPageSizeChange(Number(e.target.value)),
            }}
          />
        </>
      )}
    </SurfacePanel>
  );
};

export default RankingPanel;
