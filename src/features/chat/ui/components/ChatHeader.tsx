import { Box, MenuItem, Stack, TextField, Typography } from "@mui/material";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { COLORS } from "@/shared/theme/colors";
import {
  useSurfaceColors,
  useSurfaceInputSx,
} from "@/shared/theme/useSurfaceColors";
import ActionIconButton from "@/shared/ui/data-table/ActionIconButton";
import type { ChatSession } from "../../domain/chatMessage";

interface ChatHeaderProps {
  session: ChatSession | null;
  selectedUnitId: string;
  onUnitChange: (unitId: string) => void;
  isConnected: boolean;
  onRefresh: () => void;
}

export const ChatHeader = ({
  session,
  selectedUnitId,
  onUnitChange,
  isConnected,
  onRefresh,
}: ChatHeaderProps) => {
  const colors = useSurfaceColors();
  const inputSx = useSurfaceInputSx();
  const units = session?.units ?? [];

  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={1.5}
      alignItems={{ xs: "stretch", sm: "center" }}
    >
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        role="status"
        sx={{ fontSize: 13, color: colors.textSecondary }}
      >
        <Box
          component="span"
          aria-hidden
          sx={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            bgcolor: isConnected ? COLORS.success : COLORS.warning,
          }}
        />
        <span>{isConnected ? "Conectado" : "Reconectando..."}</span>
      </Stack>

      <TextField
        select
        size="small"
        label="Loja de envio"
        value={selectedUnitId}
        onChange={(event) => onUnitChange(event.target.value)}
        disabled={units.length === 0}
        sx={{ ...inputSx, minWidth: { sm: 220 } }}
      >
        {units.map((unit) => (
          <MenuItem key={unit.id} value={String(unit.id)}>
            {unit.name}
            {unit.isMain && (
              <Typography
                component="span"
                sx={{ ml: 1, fontSize: 12, color: colors.textSecondary }}
              >
                (Matriz)
              </Typography>
            )}
          </MenuItem>
        ))}
      </TextField>

      <ActionIconButton
        title="Atualizar mensagens"
        icon={<RefreshRoundedIcon fontSize="small" />}
        onClick={onRefresh}
      />
    </Stack>
  );
};
