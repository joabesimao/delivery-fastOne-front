import { useMemo } from "react";
import { Alert, Box, Button, Grid, Stack, Typography } from "@mui/material";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import { useDeliveries } from "@/features/deliveries";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";
import type { ProportionItem } from "@/shared/ui/charts/ProportionBars";
import SurfaceCard from "@/shared/ui/data-table/SurfaceCard";
import MetricTile from "@/shared/ui/MetricTile";
import {
  summarizeDistribution,
  type DistributionItem,
} from "../../domain/deliveryDistribution";
import DistributionCard from "./DistributionCard";
import ReportsSkeleton from "./ReportsSkeleton";

const toProportion = (
  items: DistributionItem[],
  colorOf: (item: DistributionItem) => string,
): ProportionItem[] =>
  items.map((item) => ({
    key: item.name,
    label: item.name,
    value: item.value,
    color: colorOf(item),
  }));

const DashboardReports = () => {
  const colors = useSurfaceColors();
  const deliveriesQuery = useDeliveries();
  const summary = useMemo(
    () => summarizeDistribution(deliveriesQuery.data ?? []),
    [deliveriesQuery.data],
  );
  const loading = deliveriesQuery.isPending;
  const failed = deliveriesQuery.isError;
  const ready = !loading && !failed;
  const brand = colors.isDark ? "#6b83f2" : COLORS.brand;
  const overallColor = (item: DistributionItem) => {
    if (item.name === "Finalizadas") return COLORS.success;
    if (item.name === "Cancelados") return COLORS.danger;
    return colors.isDark ? COLORS.warningHover : COLORS.warning;
  };

  const metrics = [
    {
      label: "Entregas",
      value: summary.total,
      hint: "volume total registrado",
      icon: <AssignmentTurnedInOutlinedIcon />,
    },
    {
      label: "Finalizadas",
      value: summary.finished,
      hint: "pedidos concluídos",
      icon: <TaskAltOutlinedIcon />,
    },
    {
      label: "Cidades atendidas",
      value: summary.cities.length,
      hint: "com entregas",
      icon: <PublicOutlinedIcon />,
    },
    {
      label: "Bairros atendidos",
      value: summary.neighborhoods.length,
      hint: "com entregas",
      icon: <LocationOnOutlinedIcon />,
    },
  ];

  return (
    <Stack spacing={2}>
      <SurfaceCard
        title="Distribuição das entregas"
        description="Participação de cada bairro, cidade e situação no total de entregas"
        actions={
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => void deliveriesQuery.refetch()}
            disabled={deliveriesQuery.isFetching}
          >
            Recarregar
          </Button>
        }
      >
        <Box px={3} py={2.5}>
          {failed ? (
            <Alert severity="error">
              Erro ao carregar os relatórios de entregas.
            </Alert>
          ) : (
            <Grid container spacing={2}>
              {metrics.map((metric) => (
                <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={metric.label}>
                  <MetricTile {...metric} loading={loading} />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      </SurfaceCard>

      {loading && <ReportsSkeleton />}

      {ready && summary.total === 0 && (
        <Typography
          sx={{
            py: 6,
            textAlign: "center",
            fontSize: 14,
            color: colors.textSecondary,
          }}
        >
          Nenhuma entrega registrada para gerar relatórios.
        </Typography>
      )}

      {ready && summary.total > 0 && (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, lg: 4 }}>
            <DistributionCard
              title="Por bairro"
              description="Bairros com mais entregas"
              items={toProportion(summary.neighborhoods, () => brand)}
            />
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            <DistributionCard
              title="Por cidade"
              description="Cidades com mais entregas"
              items={toProportion(summary.cities, () => brand)}
            />
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            <DistributionCard
              title="Situação geral"
              description="Finalizadas, pendentes e canceladas"
              items={toProportion(summary.overall, overallColor)}
            />
          </Grid>
        </Grid>
      )}
    </Stack>
  );
};

export default DashboardReports;
