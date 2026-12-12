import {
  Box,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { COLORS } from "@/shared/theme/colors";
import {
  useSurfaceColors,
  useSurfaceInputSx,
} from "@/shared/theme/useSurfaceColors";
import CreateButton from "@/shared/ui/CreateButton";
import {
  PERIOD_OPTIONS,
  type DashboardPeriod,
  type DateInputRange,
} from "../../domain/dashboardPeriod";

interface DashboardHeaderProps {
  greeting: string;
  todayLabel: string;
  connected: boolean;
  period: DashboardPeriod;
  customRange: DateInputRange;
  onPeriodChange: (period: DashboardPeriod) => void;
  onCustomRangeChange: (changes: Partial<DateInputRange>) => void;
  onNewOrder: () => void;
}

const DashboardHeader = ({
  greeting,
  todayLabel,
  connected,
  period,
  customRange,
  onPeriodChange,
  onCustomRangeChange,
  onNewOrder,
}: DashboardHeaderProps) => {
  const colors = useSurfaceColors();
  const inputSx = useSurfaceInputSx();

  return (
    <Stack
      direction={{ xs: "column", lg: "row" }}
      justifyContent="space-between"
      alignItems={{ xs: "flex-start", lg: "center" }}
      gap={2}
    >
      <Box>
        <Typography
          component="h1"
          sx={{ fontSize: 22, fontWeight: 600, color: colors.textPrimary }}
        >
          Olá, {greeting}
        </Typography>
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          flexWrap="wrap"
          mt={0.5}
          sx={{ fontSize: 13, color: colors.textSecondary }}
        >
          <Box
            component="span"
            sx={{
              display: "inline-block",
              "&::first-letter": { textTransform: "uppercase" },
            }}
          >
            {todayLabel}
          </Box>
          <Box component="span" aria-hidden>
            ·
          </Box>
          <Stack
            component="span"
            direction="row"
            spacing={0.75}
            alignItems="center"
            role="status"
          >
            <Box
              component="span"
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: connected ? COLORS.success : COLORS.warning,
              }}
            />
            <span>
              {connected ? "Conectado em tempo real" : "Reconectando..."}
            </span>
          </Stack>
        </Stack>
      </Box>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.25}
        alignItems={{ xs: "stretch", sm: "center" }}
      >
        <ToggleButtonGroup
          exclusive
          size="small"
          aria-label="Período"
          value={period}
          onChange={(_, value: DashboardPeriod | null) =>
            value && onPeriodChange(value)
          }
          sx={{
            bgcolor: colors.cardBg,
            "& .MuiToggleButton-root": {
              px: 1.5,
              fontSize: 13,
              fontWeight: 600,
              textTransform: "none",
              color: colors.textSecondary,
              borderColor: colors.border,
            },
            "& .MuiToggleButton-root.Mui-selected": {
              color: colors.isDark ? "#C7D2FE" : COLORS.brand,
              bgcolor: colors.isDark
                ? "rgba(67,97,238,0.24)"
                : COLORS.brandSoft,
            },
          }}
        >
          {PERIOD_OPTIONS.map((option) => (
            <ToggleButton key={option.value} value={option.value}>
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        {period === "custom" && (
          <Stack direction="row" spacing={1}>
            <TextField
              type="date"
              size="small"
              value={customRange.start}
              onChange={(e) => onCustomRangeChange({ start: e.target.value })}
              slotProps={{ htmlInput: { "aria-label": "Data inicial" } }}
              sx={inputSx}
            />
            <TextField
              type="date"
              size="small"
              value={customRange.end}
              onChange={(e) => onCustomRangeChange({ end: e.target.value })}
              slotProps={{ htmlInput: { "aria-label": "Data final" } }}
              sx={inputSx}
            />
          </Stack>
        )}

        <CreateButton onClick={onNewOrder} sx={{ whiteSpace: "nowrap" }}>
          Novo pedido
        </CreateButton>
      </Stack>
    </Stack>
  );
};

export default DashboardHeader;
