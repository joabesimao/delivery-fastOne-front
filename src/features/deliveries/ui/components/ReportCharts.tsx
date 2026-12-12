import type { ReactNode } from "react";
import { Box, Grid, Skeleton } from "@mui/material";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";
import ProportionBars from "@/shared/ui/charts/ProportionBars";
import SurfaceCard from "@/shared/ui/data-table/SurfaceCard";
import {
  DELIVERY_STATUS_LABEL,
  type DeliveryStatus,
} from "../../domain/delivery";
import type { CountByName } from "../../domain/deliveryReport";
import { deliveryStatusChartColor } from "./deliveryStatusColor";

const CHART_HEIGHT = 240;

interface ReportChartsProps {
  loading: boolean;
  byNeighborhood: CountByName[];
  byStatus: { status: DeliveryStatus; value: number }[];
}

const EmptyChart = () => {
  const colors = useSurfaceColors();
  return (
    <Box
      height={CHART_HEIGHT}
      display="grid"
      sx={{ placeItems: "center", color: colors.textSecondary, fontSize: 14 }}
    >
      Nenhum pedido no período.
    </Box>
  );
};

const NeighborhoodChart = ({ data }: { data: CountByName[] }) => {
  const colors = useSurfaceColors();
  const brand = colors.isDark ? "#6b83f2" : COLORS.brand;
  const tick = { fontSize: 12, fill: colors.textSecondary };

  return (
    <Box sx={{ width: "100%", height: CHART_HEIGHT }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
        >
          <CartesianGrid vertical={false} stroke={colors.border} />
          <XAxis
            dataKey="name"
            tick={tick}
            tickLine={false}
            axisLine={{ stroke: colors.border }}
            interval={0}
          />
          <YAxis
            allowDecimals={false}
            tick={tick}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ fill: colors.rowHover }}
            formatter={(value) => [`${value} pedido(s)`, "Entregas"]}
            contentStyle={{
              background: colors.cardBg,
              border: `1px solid ${colors.border}`,
              borderRadius: 8,
              fontSize: 13,
              color: colors.textPrimary,
            }}
            labelStyle={{ color: colors.textPrimary, fontWeight: 600 }}
          />
          <Bar
            dataKey="value"
            name="Entregas"
            fill={brand}
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
};

const StatusBreakdown = ({ data }: { data: ReportChartsProps["byStatus"] }) => {
  const { isDark } = useSurfaceColors();
  return (
    <ProportionBars
      unit="pedido(s)"
      minHeight={CHART_HEIGHT}
      items={data.map((item) => ({
        key: item.status,
        label: DELIVERY_STATUS_LABEL[item.status],
        value: item.value,
        color: deliveryStatusChartColor(item.status, isDark),
      }))}
    />
  );
};

const ReportCharts = ({
  loading,
  byNeighborhood,
  byStatus,
}: ReportChartsProps) => {
  const hasData = byStatus.some((item) => item.value > 0);

  const content = (chart: ReactNode) => {
    if (loading) return <Skeleton variant="rounded" height={CHART_HEIGHT} />;
    return hasData ? chart : <EmptyChart />;
  };

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, lg: 7 }}>
        <SurfaceCard
          title="Entregas por bairro"
          description="Bairros com mais pedidos"
        >
          <Box px={3} py={2.5}>
            {content(<NeighborhoodChart data={byNeighborhood} />)}
          </Box>
        </SurfaceCard>
      </Grid>
      <Grid size={{ xs: 12, lg: 5 }}>
        <SurfaceCard
          title="Distribuição por status"
          description="Situação atual dos pedidos"
        >
          <Box px={3} py={2.5}>
            {content(<StatusBreakdown data={byStatus} />)}
          </Box>
        </SurfaceCard>
      </Grid>
    </Grid>
  );
};

export default ReportCharts;
