import { Button, type ButtonProps } from "@mui/material";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";

const CancelButton = ({ children = "Cancelar", sx, ...props }: ButtonProps) => {
  const colors = useSurfaceColors();

  return (
    <Button
      {...props}
      sx={[
        {
          bgcolor: colors.cancelBg,
          color: colors.cancelText,
          "&:hover": { bgcolor: colors.cancelHoverBg },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Button>
  );
};

export default CancelButton;
