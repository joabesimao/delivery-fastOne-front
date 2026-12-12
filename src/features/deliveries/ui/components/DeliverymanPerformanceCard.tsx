import type { ReactNode } from "react";
import {
  Avatar,
  Box,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { formatCurrency } from "@/shared/lib/format/currency";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";
import {
  initialsOf,
  type DeliverymanPerformance,
} from "../../domain/deliveryReport";

const PerformanceShell = ({ children }: { children: ReactNode }) => {
  const colors = useSurfaceColors();
  return (
    <Paper
      elevation={0}
      sx={{
        height: "100%",
        p: 2,
        bgcolor: colors.cardBg,
        border: `1px solid ${colors.border}`,
        boxShadow: "none",
      }}
    >
      <Stack spacing={1.5}>{children}</Stack>
    </Paper>
  );
};

export const DeliverymanPerformanceSkeleton = () => (
  <PerformanceShell>
    <Stack direction="row" spacing={1.25} alignItems="center">
      <Skeleton variant="circular" width={32} height={32} />
      <Box flex={1}>
        <Skeleton variant="text" width="60%" />
        <Skeleton variant="text" width="40%" />
      </Box>
    </Stack>
    <Skeleton variant="rounded" height={6} />
    <Skeleton variant="text" width="80%" />
  </PerformanceShell>
);

const Counter = ({ value, label }: { value: number; label: string }) => {
  const colors = useSurfaceColors();
  return (
    <Box flex={1}>
      <Typography
        sx={{
          fontSize: 18,
          fontWeight: 700,
          color: colors.textPrimary,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </Typography>
      <Typography sx={{ fontSize: 12, color: colors.textSecondary }}>
        {label}
      </Typography>
    </Box>
  );
};

const DeliverymanPerformanceCard = ({
  item,
}: {
  item: DeliverymanPerformance;
}) => {
  const colors = useSurfaceColors();

  return (
    <PerformanceShell>
      <Stack direction="row" spacing={1.25} alignItems="center" minWidth={0}>
        <Avatar
          sx={{
            width: 32,
            height: 32,
            fontSize: 13,
            bgcolor: colors.isDark ? "rgba(67,97,238,0.24)" : COLORS.brandSoft,
            color: colors.isDark ? "#C7D2FE" : COLORS.brand,
          }}
        >
          {initialsOf(item.name)}
        </Avatar>
        <Box minWidth={0}>
          <Typography
            noWrap
            sx={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary }}
          >
            {item.name}
          </Typography>
          <Typography noWrap sx={{ fontSize: 12, color: colors.textSecondary }}>
            {item.phone}
          </Typography>
        </Box>
      </Stack>

      <Box>
        <Stack direction="row" justifyContent="space-between" mb={0.75}>
          <Typography sx={{ fontSize: 12, color: colors.textSecondary }}>
            Taxa de conclusão
          </Typography>
          <Typography
            sx={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary }}
          >
            {item.completionRate}%
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={item.completionRate}
          aria-label={`Taxa de conclusão de ${item.name}`}
          sx={{
            height: 6,
            borderRadius: 99,
            bgcolor: colors.border,
            "& .MuiLinearProgress-bar": {
              borderRadius: 99,
              bgcolor: COLORS.brand,
            },
          }}
        />
      </Box>

      <Stack direction="row" spacing={1}>
        <Counter value={item.total} label="Total" />
        <Counter value={item.finished} label="Concluídos" />
        <Counter value={item.active} label="Ativos" />
      </Stack>

      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        pt={1.25}
        sx={{ borderTop: `1px solid ${colors.border}` }}
      >
        <Typography sx={{ fontSize: 12, color: colors.textSecondary }}>
          Receita gerada
        </Typography>
        <Typography
          sx={{ fontSize: 14, fontWeight: 700, color: colors.textPrimary }}
        >
          {formatCurrency(item.revenue)}
        </Typography>
      </Stack>
    </PerformanceShell>
  );
};

export default DeliverymanPerformanceCard;
