import { useId, type ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";

export interface SettingRowIds {
  titleId: string;
  descriptionId: string;
}

interface SettingRowProps {
  icon: ReactNode;
  title: string;
  description: string;
  action: (ids: SettingRowIds) => ReactNode;
}

const SettingRow = ({ icon, title, description, action }: SettingRowProps) => {
  const colors = useSurfaceColors();
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: { xs: "flex-start", sm: "center" },
        flexDirection: { xs: "column", sm: "row" },
        justifyContent: "space-between",
        gap: 2,
        py: 2.5,
        "& + &": { borderTop: `1px solid ${colors.border}` },
      }}
    >
      <Stack direction="row" spacing={2} alignItems="center" minWidth={0}>
        <Box
          aria-hidden
          sx={{
            width: 44,
            height: 44,
            flexShrink: 0,
            borderRadius: 1,
            display: "grid",
            placeItems: "center",
            bgcolor: colors.isDark ? "rgba(67,97,238,0.16)" : COLORS.brandSoft,
          }}
        >
          {icon}
        </Box>
        <Box minWidth={0}>
          <Typography
            id={titleId}
            component="div"
            sx={{ fontSize: 15, fontWeight: 600, color: colors.textPrimary }}
          >
            {title}
          </Typography>
          <Typography
            id={descriptionId}
            variant="body2"
            sx={{ color: colors.textSecondary, mt: 0.25 }}
          >
            {description}
          </Typography>
        </Box>
      </Stack>
      <Box flexShrink={0}>{action({ titleId, descriptionId })}</Box>
    </Box>
  );
};

export default SettingRow;
