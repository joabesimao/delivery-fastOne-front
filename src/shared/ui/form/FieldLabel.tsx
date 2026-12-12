import { Typography } from "@mui/material";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";

interface FieldLabelProps {
  label: string;
  htmlFor?: string;
}

const FieldLabel = ({ label, htmlFor }: FieldLabelProps) => {
  const colors = useSurfaceColors();

  return (
    <Typography
      component={htmlFor ? "label" : "p"}
      htmlFor={htmlFor}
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
