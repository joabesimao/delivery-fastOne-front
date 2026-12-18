import type { ReactNode } from "react";
import { Alert, Box, CircularProgress } from "@mui/material";
import SurfaceCard from "./SurfaceCard";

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
}: SurfacePanelProps) => (
  <SurfaceCard title={title} description={description} actions={actions}>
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
  </SurfaceCard>
);

export default SurfacePanel;
