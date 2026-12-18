import { Box, Skeleton, Stack, Typography } from "@mui/material";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";
import SurfaceCard from "@/shared/ui/data-table/SurfaceCard";
import type { DashboardPerformance } from "../../domain/dashboardMetrics";

const CHART_HEIGHT = 220;

interface DeliveryPerformanceCardProps {
  performance: DashboardPerformance | undefined;
  loading: boolean;
}

const Indicator = ({ label, value }: { label: string; value: string }) => {
  const colors = useSurfaceColors();
  return (
    <Box>
      <Typography sx={{ fontSize: 12, color: colors.textSecondary }}>
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: 15,
          fontWeight: 600,
          color: colors.textPrimary,
          fontVariantNumeric: "tabular-nums",
          "&::first-letter": { textTransform: "uppercase" },
        }}
      >
        {value}
      </Typography>
    </Box>
  );
};

const DeliveryPerformanceCard = ({
  performance,
  loading,
}: DeliveryPerformanceCardProps) => {
  const colors = useSurfaceColors();
  const brand = colors.isDark ? "#6b83f2" : COLORS.brand;
  const muted = colors.isDark ? "rgba(107,131,242,0.35)" : "#C3CDF8";
  const tick = { fontSize: 12, fill: colors.textSecondary };

  return (
    <SurfaceCard
      title="Desempenho de entregas"
      description="Pedidos por dia no período selecionado"
    >
      <Stack spacing={2} px={3} py={2.5}>
        <Stack direction="row" spacing={4} flexWrap="wrap" useFlexGap>
          <Indicator
            label="Tempo médio"
            value={
              performance?.avgDeliveryMinutes != null
                ? `${performance.avgDeliveryMinutes} min`
                : "—"
            }
          />
          <Indicator
            label="Dia de pico"
            value={performance?.peakDay?.label ?? "—"}
          />
          <Indicator
            label="Total"
            value={performance ? `${performance.totalOrders} entregas` : "—"}
          />
        </Stack>

        {loading ? (
          <Skeleton variant="rounded" height={CHART_HEIGHT} />
        ) : performance && performance.days.length > 0 ? (
          <Box sx={{ width: "100%", height: CHART_HEIGHT }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={performance.days}
                margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
              >
                <CartesianGrid vertical={false} stroke={colors.border} />
                <XAxis
                  dataKey="label"
                  tick={tick}
                  tickLine={false}
                  axisLine={{ stroke: colors.border }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={tick}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: colors.rowHover }}
                  formatter={(value) => [`${value} pedido(s)`, "Pedidos"]}
                  contentStyle={{
                    background: colors.cardBg,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 8,
                    fontSize: 13,
                    color: colors.textPrimary,
                  }}
                  labelStyle={{ color: colors.textPrimary, fontWeight: 600 }}
                />
                <Bar dataKey="total" radius={[4, 4, 0, 0]} maxBarSize={32}>
                  {performance.days.map((day) => (
                    <Cell
                      key={day.date}
                      fill={
                        performance.peakDay?.date === day.date ? brand : muted
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Box>
        ) : (
          <Box
            height={CHART_HEIGHT}
            display="grid"
            sx={{
              placeItems: "center",
              fontSize: 14,
              color: colors.textSecondary,
            }}
          >
            Nenhuma entrega registrada no período.
          </Box>
        )}

        <Typography sx={{ fontSize: 12, color: colors.textSecondary }}>
          Barra em destaque: dia de pico. Tempo médio calculado a partir de
          pedidos finalizados.
        </Typography>
      </Stack>
    </SurfaceCard>
  );
};

export default DeliveryPerformanceCard;
