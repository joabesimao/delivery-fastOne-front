import { Chip, useTheme } from "@mui/material";
import { COLORS } from "@/shared/theme/colors";

const IdChip = ({ id }: { id: number | string }) => {
  const isDark = useTheme().palette.mode === "dark";

  return (
    <Chip
      label={id}
      size="small"
      sx={{
        backgroundColor: isDark ? "rgba(67,97,238,0.24)" : COLORS.brandSoft,
        color: isDark ? "#C7D2FE" : COLORS.brand,
        fontWeight: 600,
        fontSize: 12,
        height: 22,
      }}
    />
  );
};

export default IdChip;
