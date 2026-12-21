import type { ReactNode } from "react";
import { Box, Paper, Typography } from "@mui/material";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";

interface SurfaceCardProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

const SurfaceCard = ({
  title,
  description,
  actions,
  children,
}: SurfaceCardProps) => {
  const colors = useSurfaceColors();

  return (
    <Paper
      elevation={0}
      sx={{
        bgcolor: colors.cardBg,
        border: `1px solid ${colors.border}`,
        overflow: "hidden",
        height: "100%",
        display: "flex",
        flexDirection: "column",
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
      {children}
    </Paper>
  );
};

export default SurfaceCard;
