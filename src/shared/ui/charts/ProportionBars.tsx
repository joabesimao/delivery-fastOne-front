import { Box, Stack, Typography } from "@mui/material";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";

export interface ProportionItem {
  key: string;
  label: string;
  value: number;
  color: string;
}

interface ProportionBarsProps {
  items: ProportionItem[];
  unit: string;
  minHeight?: number;
}

const ProportionBars = ({ items, unit, minHeight }: ProportionBarsProps) => {
  const colors = useSurfaceColors();
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <Stack spacing={2.5} justifyContent="center" minHeight={minHeight}>
      {items.map((item) => {
        const percent = total > 0 ? Math.round((item.value / total) * 100) : 0;
        return (
          <Box key={item.key}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="baseline"
              gap={2}
              mb={0.75}
            >
              <Typography
                noWrap
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: colors.textPrimary,
                }}
              >
                {item.label}
              </Typography>
              <Typography
                sx={{
                  flexShrink: 0,
                  fontSize: 13,
                  color: colors.textSecondary,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {item.value} {unit} · {percent}%
              </Typography>
            </Stack>
            <Box
              role="meter"
              aria-label={item.label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              sx={{ height: 8, borderRadius: 99, bgcolor: colors.border }}
            >
              <Box
                sx={{
                  width: `${percent}%`,
                  height: "100%",
                  borderRadius: 99,
                  bgcolor: item.color,
                }}
              />
            </Box>
          </Box>
        );
      })}
    </Stack>
  );
};

export default ProportionBars;
