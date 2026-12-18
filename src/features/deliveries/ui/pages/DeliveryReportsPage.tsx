import { useMemo } from "react";
import { Alert, Box, Button, Grid, Stack, Typography } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";
import SurfaceCard from "@/shared/ui/data-table/SurfaceCard";
import {
  countByNeighborhood,
  countByStatus,
  summarizeDeliveries,
  topDeliverymenPerformance,
} from "../../domain/deliveryReport";
import { useDeliveries } from "../../application/deliveryQueries";
import { useDeliveryRealtimeSync } from "../../application/useDeliveryRealtimeSync";
import DeliverymanPerformanceCard, {
  DeliverymanPerformanceSkeleton,
} from "../components/DeliverymanPerformanceCard";
import ReportCharts from "../components/ReportCharts";
import ReportStatCards from "../components/ReportStatCards";

const PERFORMANCE_GRID_SIZE = { xs: 12, md: 6, lg: 4 };

const DeliveryReportsPage = () => {
  const colors = useSurfaceColors();
  const deliveriesQuery = useDeliveries();
  useDeliveryRealtimeSync();

  const loading = deliveriesQuery.isFetching;
  const deliveries = useMemo(
    () => (deliveriesQuery.isError ? [] : (deliveriesQuery.data ?? [])),
    [deliveriesQuery.data, deliveriesQuery.isError],
  );
  const report = useMemo(
    () => ({
      summary: summarizeDeliveries(deliveries),
      performance: topDeliverymenPerformance(deliveries),
      byNeighborhood: countByNeighborhood(deliveries),
      byStatus: countByStatus(deliveries),
    }),
    [deliveries],
  );

  return (
    <Stack spacing={2}>
      <SurfaceCard
        title="Relatórios de entregas"
        description="Desempenho por entregador, bairro e status dos pedidos"
        actions={
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => void deliveriesQuery.refetch()}
            disabled={loading}
          >
            Atualizar dados
          </Button>
        }
      >
        <Box px={3} py={2.5}>
          {deliveriesQuery.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              Erro ao carregar relatório de entregas.
            </Alert>
          )}
          <ReportStatCards summary={report.summary} loading={loading} />
        </Box>
      </SurfaceCard>

      <SurfaceCard
        title="Desempenho por entregador"
        description="Entregadores com mais pedidos"
      >
        <Box px={3} py={2.5}>
          {!loading && report.performance.length === 0 ? (
            <Typography
              sx={{
                py: 4,
                textAlign: "center",
                fontSize: 14,
                color: colors.textSecondary,
              }}
            >
              Nenhum pedido para analisar.
            </Typography>
          ) : (
            <Grid container spacing={2}>
              {loading
                ? [0, 1, 2].map((index) => (
                    <Grid key={index} size={PERFORMANCE_GRID_SIZE}>
                      <DeliverymanPerformanceSkeleton />
                    </Grid>
                  ))
                : report.performance.map((item) => (
                    <Grid key={item.key} size={PERFORMANCE_GRID_SIZE}>
                      <DeliverymanPerformanceCard item={item} />
                    </Grid>
                  ))}
            </Grid>
          )}
        </Box>
      </SurfaceCard>

      <ReportCharts
        loading={loading}
        byNeighborhood={report.byNeighborhood}
        byStatus={report.byStatus}
      />
    </Stack>
  );
};

export default DeliveryReportsPage;
