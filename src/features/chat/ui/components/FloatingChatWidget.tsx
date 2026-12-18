import { useEffect, useId, useRef } from "react";
import {
  Alert,
  Badge,
  Box,
  CircularProgress,
  Fab,
  IconButton,
  Paper,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";
import { useChatWidget } from "../../application/useChatWidget";
import { useDraggableWidget } from "../../application/useDraggableWidget";
import ChatWidgetBubble from "./ChatWidgetBubble";
import ChatWidgetComposer from "./ChatWidgetComposer";
import ChatWidgetStoreSelect from "./ChatWidgetStoreSelect";

const FloatingChatWidget = () => {
  const theme = useTheme();
  const colors = useSurfaceColors();
  const titleId = useId();
  const widget = useChatWidget();
  const { channel, composer } = widget;
  const { position, panelSize, beginDrag } = useDraggableWidget(widget.open);
  const listRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const fabRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);
  const myUserId = channel.session?.account.id;

  useEffect(() => {
    if (widget.open) panelRef.current?.focus();
    else if (wasOpenRef.current) fabRef.current?.focus();
    wasOpenRef.current = widget.open;
  }, [widget.open]);

  useEffect(() => {
    if (widget.open && listRef.current)
      listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [widget.open, channel.messages.length]);

  if (!widget.open) {
    return (
      <Badge
        badgeContent={widget.unreadTotal}
        color="error"
        sx={{
          position: "fixed",
          left: position.x,
          top: position.y,
          zIndex: theme.zIndex.drawer + 2,
        }}
      >
        <Fab
          ref={fabRef}
          onClick={widget.openWidget}
          onPointerDown={beginDrag}
          aria-label="Abrir chat"
          sx={{
            bgcolor: COLORS.brand,
            color: COLORS.white,
            touchAction: "none",
            "&:hover": { bgcolor: COLORS.brandHover },
          }}
        >
          <ChatBubbleOutlineRoundedIcon />
        </Fab>
      </Badge>
    );
  }

  return (
    <Paper
      ref={panelRef}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") widget.closeWidget();
      }}
      elevation={8}
      sx={{
        position: "fixed",
        left: position.x,
        top: position.y,
        width: panelSize.width,
        height: panelSize.height,
        borderRadius: 2,
        overflow: "hidden",
        zIndex: theme.zIndex.drawer + 1,
        display: "flex",
        flexDirection: "column",
        border: `1px solid ${colors.border}`,
        bgcolor: colors.cardBg,
        outline: "none",
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        onPointerDown={beginDrag}
        sx={{
          px: 2,
          py: 1.25,
          bgcolor: COLORS.brand,
          color: COLORS.white,
          cursor: "grab",
          touchAction: "none",
        }}
      >
        <Box minWidth={0}>
          <Typography id={titleId} sx={{ fontSize: 15, fontWeight: 600 }}>
            Chat entre lojas
          </Typography>
          <Typography sx={{ fontSize: 12, color: "#E0E7FF" }}>
            Mensagens em tempo real
          </Typography>
        </Box>
        <IconButton
          size="small"
          aria-label="Fechar chat"
          onClick={widget.closeWidget}
          onPointerDown={(event) => event.stopPropagation()}
          sx={{ color: COLORS.white }}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </Stack>

      <ChatWidgetStoreSelect
        session={channel.session}
        value={channel.selectedUnitId}
        unreadByStore={widget.unreadByStore}
        onChange={widget.changeStore}
      />

      <Box
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-label="Mensagens"
        tabIndex={0}
        sx={{
          flex: 1,
          overflowY: "auto",
          px: 1.5,
          py: 1.5,
          bgcolor: colors.rowHover,
          "&:focus-visible": {
            outline: `2px solid ${COLORS.brand}`,
            outlineOffset: -2,
          },
        }}
      >
        {channel.error && (
          <Alert severity="error" sx={{ mb: 1 }}>
            {channel.error}
          </Alert>
        )}
        {channel.loading && (
          <Box sx={{ display: "grid", placeItems: "center", py: 4 }}>
            <CircularProgress size={24} sx={{ color: COLORS.brand }} />
          </Box>
        )}
        {!channel.loading && channel.messages.length === 0 && (
          <Typography
            variant="body2"
            sx={{ textAlign: "center", py: 4, color: colors.textSecondary }}
          >
            Nenhuma mensagem ainda.
          </Typography>
        )}
        <Stack component="ul" spacing={1} sx={{ m: 0, p: 0 }}>
          {channel.messages.map((message) => (
            <ChatWidgetBubble
              key={message.id}
              message={message}
              mine={message.sender.id === myUserId}
            />
          ))}
        </Stack>
      </Box>

      <ChatWidgetComposer
        text={composer.text}
        attachmentName={composer.attachment?.name ?? null}
        canSend={composer.canSend}
        onTextChange={composer.setText}
        onAttach={composer.attach}
        onClearAttachment={composer.clearAttachment}
        onSend={() => void composer.send()}
      />
    </Paper>
  );
};

export default FloatingChatWidget;
