import type { ReactNode } from "react";
import { Box } from "@mui/material";
import FieldLabel from "@/shared/ui/form/FieldLabel";

interface SurfaceFilterProps {
  label: string;
  minWidth: number;
  htmlFor?: string;
  children: ReactNode;
}

const SurfaceFilter = ({
  label,
  minWidth,
  htmlFor,
  children,
}: SurfaceFilterProps) => {
  return (
    <Box flex="1" minWidth={minWidth}>
      <FieldLabel label={label} htmlFor={htmlFor} />
      {children}
    </Box>
  );
};

export default SurfaceFilter;
