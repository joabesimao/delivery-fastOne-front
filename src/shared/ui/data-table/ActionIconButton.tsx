import type { ReactNode } from "react";
import { CircularProgress, IconButton, Tooltip } from "@mui/material";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";

interface ActionIconButtonProps {
  title: string;
  icon: ReactNode;
  color?: string;
  hoverColor?: string;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
}

const ActionIconButton = ({
  title,
  icon,
  color,
  hoverColor,
  onClick,
  disabled = false,
  loading = false,
}: ActionIconButtonProps) => {
  const colors = useSurfaceColors();
  const custom = color !== undefined;

  return (
    <Tooltip title={title} describeChild>
      <span style={{ display: "inline-flex" }}>
        <IconButton
          size="small"
          aria-label={title}
          disabled={disabled}
          onClick={onClick}
          sx={{
            width: 36,
            height: 36,
            borderRadius: "5px",
            color: custom ? COLORS.white : colors.actionIcon,
            bgcolor: color ?? colors.actionBg,
            "&:hover": { bgcolor: hoverColor ?? colors.actionHoverBg },
            "&.Mui-disabled": { opacity: 0.5 },
          }}
        >
          {loading ? (
            <CircularProgress
              size={14}
              sx={{ color: custom ? COLORS.white : colors.actionIcon }}
            />
          ) : (
            icon
          )}
        </IconButton>
      </span>
    </Tooltip>
  );
};

export default ActionIconButton;
