import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";

interface FormSectionProps {
  title: string;
  children: ReactNode;
}

const FormSection = ({ title, children }: FormSectionProps) => (
  <Box component="section">
    <Typography
      component="h3"
      sx={{ fontSize: 15, fontWeight: 700, color: "text.primary", mb: 1.5 }}
    >
      {title}
    </Typography>
    {children}
  </Box>
);

export default FormSection;
