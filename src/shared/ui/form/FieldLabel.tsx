import { Typography } from "@mui/material";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";

const FieldLabel = ({ label }: { label: string }) => {
  const colors = useSurfaceColors();

  return (
    <Typography
      sx={{
        display: "block",
        mb: 0.75,
        fontSize: 14,
        fontWeight: 600,
        color: colors.label,
      }}
    >
      {label}
    </Typography>
  );
};

export default FieldLabel;
