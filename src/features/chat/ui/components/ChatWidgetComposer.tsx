import { useRef, type ChangeEvent, type KeyboardEvent } from "react";
import { Box, IconButton, Stack, TextField, Typography } from "@mui/material";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import { COLORS } from "@/shared/theme/colors";
import {
  useSurfaceColors,
  useSurfaceInputSx,
} from "@/shared/theme/useSurfaceColors";

interface ChatWidgetComposerProps {
  text: string;
  attachmentName: string | null;
  canSend: boolean;
  onTextChange: (text: string) => void;
  onAttach: (file: File) => Promise<void>;
  onClearAttachment: () => void;
  onSend: () => void;
}

const ChatWidgetComposer = ({
  text,
  attachmentName,
  canSend,
  onTextChange,
  onAttach,
  onClearAttachment,
  onSend,
}: ChatWidgetComposerProps) => {
  const colors = useSurfaceColors();
  const inputSx = useSurfaceInputSx();
  const inputFileRef = useRef<HTMLInputElement | null>(null);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await onAttach(file);
    event.target.value = "";
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && canSend) {
      event.preventDefault();
      onSend();
    }
  };

  return (
    <Box
      sx={{
        px: 1.5,
        py: 1.25,
        borderTop: `1px solid ${colors.border}`,
        bgcolor: colors.cardBg,
      }}
    >
      {attachmentName !== null && (
        <Stack direction="row" alignItems="center" spacing={0.5} mb={1}>
          <Typography
            variant="body2"
            noWrap
            sx={{ flex: 1, minWidth: 0, color: colors.textSecondary }}
          >
            Imagem anexada: {attachmentName || "imagem"}
          </Typography>
          <IconButton
            size="small"
            aria-label="Remover imagem"
            onClick={onClearAttachment}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Stack>
      )}

      <Stack direction="row" spacing={1} alignItems="flex-end">
        <IconButton
          aria-label={
            attachmentName !== null ? "Trocar imagem" : "Anexar imagem"
          }
          onClick={() => inputFileRef.current?.click()}
          sx={{ color: colors.actionIcon }}
        >
          <AddPhotoAlternateOutlinedIcon />
        </IconButton>
        <TextField
          size="small"
          fullWidth
          multiline
          maxRows={3}
          placeholder="Digite uma mensagem..."
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          onKeyDown={handleKeyDown}
          sx={inputSx}
          slotProps={{ htmlInput: { "aria-label": "Mensagem" } }}
        />
        <IconButton
          aria-label="Enviar mensagem"
          aria-keyshortcuts="Control+Enter Meta+Enter"
          title="Enviar (Ctrl+Enter)"
          onClick={onSend}
          disabled={!canSend}
          sx={{
            bgcolor: COLORS.brand,
            color: COLORS.white,
            borderRadius: 1,
            "&:hover": { bgcolor: COLORS.brandHover },
            "&.Mui-disabled": {
              bgcolor: colors.actionBg,
              color: colors.actionIcon,
            },
          }}
        >
          <SendRoundedIcon fontSize="small" />
        </IconButton>
      </Stack>
      <input
        ref={inputFileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => void handleFile(event)}
      />
    </Box>
  );
};

export default ChatWidgetComposer;
