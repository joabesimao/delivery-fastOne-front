import { useRef, type ChangeEvent, type KeyboardEvent } from "react";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import { COLORS } from "@/shared/theme/colors";
import {
  useSurfaceColors,
  useSurfaceInputSx,
} from "@/shared/theme/useSurfaceColors";
import ActionIconButton from "@/shared/ui/data-table/ActionIconButton";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

interface ChatInputProps {
  disabled?: boolean;
  sending?: boolean;
  text: string;
  imagePreview: string | null;
  imageName?: string;
  onTextChange: (text: string) => void;
  onImageSelect: (file: File) => void;
  onImageClear: () => void;
  onInvalidImage: (message: string) => void;
  onSend: () => void;
  maxMessageLength?: number;
}

export const ChatInput = ({
  disabled = false,
  sending = false,
  text,
  imagePreview,
  imageName = "",
  onTextChange,
  onImageSelect,
  onImageClear,
  onInvalidImage,
  onSend,
  maxMessageLength = 2000,
}: ChatInputProps) => {
  const colors = useSurfaceColors();
  const inputSx = useSurfaceInputSx();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const blocked = disabled || sending;
  const canSend = !blocked && (text.trim().length > 0 || Boolean(imagePreview));
  const nearLimit = text.length > maxMessageLength * 0.8;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onInvalidImage("Selecione um arquivo de imagem.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      onInvalidImage("A imagem não pode ter mais de 10MB.");
      return;
    }
    onImageSelect(file);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && canSend) {
      event.preventDefault();
      onSend();
    }
  };

  return (
    <Box>
      {imagePreview && (
        <Stack direction="row" spacing={1.5} alignItems="center" mb={1.5}>
          <Box
            component="img"
            src={imagePreview}
            alt="Prévia da imagem anexada"
            sx={{
              width: 64,
              height: 64,
              objectFit: "cover",
              borderRadius: 1,
              border: `1px solid ${colors.border}`,
            }}
          />
          <Typography
            variant="body2"
            noWrap
            sx={{ color: colors.textSecondary, minWidth: 0 }}
          >
            {imageName || "Imagem anexada"}
          </Typography>
          <IconButton
            size="small"
            aria-label="Remover imagem"
            onClick={onImageClear}
            disabled={sending}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Stack>
      )}

      <Stack direction="row" spacing={1} alignItems="flex-end">
        <ActionIconButton
          title={imagePreview ? "Trocar imagem" : "Anexar imagem"}
          icon={<PhotoCameraOutlinedIcon fontSize="small" />}
          onClick={() => fileInputRef.current?.click()}
          disabled={blocked}
        />
        <TextField
          fullWidth
          multiline
          maxRows={6}
          size="small"
          placeholder="Digite sua mensagem (Ctrl+Enter para enviar)"
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          sx={inputSx}
          slotProps={{
            htmlInput: {
              "aria-label": "Mensagem",
              readOnly: sending,
              maxLength: maxMessageLength,
            },
          }}
        />
        <Button
          variant="contained"
          onClick={onSend}
          disabled={!canSend}
          aria-label={sending ? "Enviando" : undefined}
          endIcon={sending ? undefined : <SendRoundedIcon />}
          sx={{ minWidth: 104, flexShrink: 0 }}
        >
          {sending ? (
            <CircularProgress size={20} aria-hidden color="inherit" />
          ) : (
            "Enviar"
          )}
        </Button>
      </Stack>

      {nearLimit && (
        <Typography
          variant="caption"
          role="status"
          sx={{
            display: "block",
            mt: 0.75,
            textAlign: "right",
            color: COLORS.danger,
          }}
        >
          {text.length} / {maxMessageLength} caracteres
        </Typography>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleFileChange}
      />
    </Box>
  );
};
