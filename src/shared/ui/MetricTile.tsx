import type { ReactNode } from "react";
import { Box, Paper, Skeleton, Stack, Typography } from "@mui/material";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";

interface MetricTileProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  loading?: boolean;
}

const MetricTile = ({
  label,
  value,
  icon,
  loading = false,
}: MetricTileProps) => {
  const colors = useSurfaceColors();

  return (
    <Paper
      elevation={0}
      role="group"
      aria-label={label}
      sx={{
        height: "100%",
        p: 2,
        bgcolor: colors.cardBg,
        border: `1px solid ${colors.border}`,
        boxShadow: "none",
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography
          sx={{ fontSize: 13, fontWeight: 600, color: colors.textSecondary }}
        >
          {label}
        </Typography>
        <Box
          aria-hidden
          sx={{
            width: 30,
            height: 30,
            borderRadius: 2,
            display: "grid",
            placeItems: "center",
            color: colors.isDark ? "#C7D2FE" : COLORS.brand,
            bgcolor: colors.isDark ? "rgba(67,97,238,0.24)" : COLORS.brandSoft,
            "& svg": { fontSize: 18 },
          }}
        >
          {icon}
        </Box>
      </Stack>
      <Typography
        component="p"
        sx={{
          mt: 1,
          fontSize: 26,
          fontWeight: 700,
          lineHeight: 1.2,
          color: colors.textPrimary,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {loading ? <Skeleton variant="text" width="60%" /> : value}
      </Typography>
    </Paper>
  );
};

export default MetricTile;
