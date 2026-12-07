import type { ReactNode } from "react";
import { Avatar, Box, Chip, Stack, Typography } from "@mui/material";

interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  badge?: string | number;
  icon?: ReactNode;
  actions?: ReactNode;
}

const PageHeader = ({
  title,
  description,
  eyebrow,
  badge,
  icon,
  actions,
}: PageHeaderProps) => (
  <Stack
    direction={{ xs: "column", sm: "row" }}
    justifyContent="space-between"
    alignItems={{ xs: "flex-start", sm: "center" }}
    gap={1.5}
  >
    <Stack direction="row" spacing={2} alignItems="center" sx={{ minWidth: 0 }}>
      {icon && (
        <Avatar
          sx={{
            width: 44,
            height: 44,
            bgcolor: "primary.main",
            color: "primary.contrastText",
          }}
        >
          {icon}
        </Avatar>
      )}
      <Box sx={{ minWidth: 0 }}>
        {eyebrow && (
          <Chip
            label={eyebrow}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ mb: 1 }}
          />
        )}
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Typography
            variant="h5"
            component="h1"
            sx={{ fontSize: 24, fontWeight: 600 }}
          >
            {title}
          </Typography>
          {badge !== undefined && (
            <Chip
              label={badge}
              size="small"
              color="primary"
              sx={{ fontWeight: 600, "& .MuiChip-label": { px: 1.1 } }}
            />
          )}
        </Stack>
        {description && (
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        )}
      </Box>
    </Stack>
    {actions}
  </Stack>
);

export default PageHeader;
