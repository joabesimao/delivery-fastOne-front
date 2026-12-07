import { Box } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import type { ReactNode } from "react";
import ActionIconButton from "./ActionIconButton";

import { COLORS } from "@/shared/theme/colors";
interface RowActionsProps {
  onEdit?: () => void;
  onDelete?: () => void;
  onView?: () => void;
  disabled?: boolean;
  children?: ReactNode;
}

const ICON_SX = { fontSize: 18 };

const RowActions = ({
  onEdit,
  onDelete,
  onView,
  disabled = false,
  children,
}: RowActionsProps) => {
  return (
    <Box display="flex" gap={0.75}>
      {onView && (
        <ActionIconButton
          title="Visualizar"
          disabled={disabled}
          onClick={onView}
          icon={<VisibilityIcon sx={ICON_SX} />}
        />
      )}
      {onEdit && (
        <ActionIconButton
          title="Editar"
          disabled={disabled}
          onClick={onEdit}
          icon={<EditIcon sx={ICON_SX} />}
        />
      )}
      {onDelete && (
        <ActionIconButton
          title="Deletar"
          disabled={disabled}
          onClick={onDelete}
          color={COLORS.danger}
          hoverColor={COLORS.dangerHover}
          icon={<DeleteIcon sx={ICON_SX} />}
        />
      )}
      {children}
    </Box>
  );
};

export default RowActions;
