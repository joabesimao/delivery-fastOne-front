import type { ReactNode } from "react";
import { Alert, Box, CircularProgress, Paper, Typography } from "@mui/material";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";

interface SurfacePanelProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  filters: ReactNode;
  loading: boolean;
  error: string | null;
  loaderColor?: string;
  children: ReactNode;
}

const SurfacePanel = ({
  title,
  description,
  actions,
  filters,
  loading,
  error,
  loaderColor,
  children,
}: SurfacePanelProps) => {
  const colors = useSurfaceColors();

  return (
    <Paper
      elevation={0}
      sx={{
        bgcolor: colors.cardBg,
        overflow: "hidden",
      }}
    >
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={2}
        px={3}
        py={2.5}
        sx={{ borderBottom: `1px solid ${colors.border}` }}
      >
        <Box minWidth={0}>
          <Typography
            variant="h6"
            sx={{ color: colors.textPrimary, fontSize: 18, fontWeight: 600 }}
          >
            {title}
          </Typography>
          {description && (
            <Typography
              variant="body2"
              sx={{ color: colors.textSecondary, mt: 0.5 }}
            >
              {description}
            </Typography>
          )}
        </Box>
        {actions && (
          <Box display="flex" gap={1.5}>
            {actions}
          </Box>
        )}
      </Box>

      <Box display="flex" flexWrap="wrap" gap={2} px={3} py={2.5}>
        {filters}
      </Box>

      {loading && (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress sx={{ color: loaderColor }} />
        </Box>
      )}

      {error && (
        <Box px={3} py={2}>
          <Alert severity="error">{error}</Alert>
        </Box>
      )}

      {!loading && !error && children}
    </Paper>
  );
};

export default SurfacePanel;
