import type { ReactNode } from "react";
import { Box } from "@mui/material";
import SurfaceCard from "@/shared/ui/data-table/SurfaceCard";

interface SettingsPanelProps {
  title: string;
  description?: string;
  children: ReactNode;
}

const SettingsPanel = ({
  title,
  description,
  children,
}: SettingsPanelProps) => (
  <SurfaceCard title={title} description={description}>
    <Box px={3} py={1}>
      {children}
    </Box>
  </SurfaceCard>
);

export default SettingsPanel;
