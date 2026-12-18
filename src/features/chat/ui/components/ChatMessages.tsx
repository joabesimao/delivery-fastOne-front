import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { Box, CircularProgress, Stack, Typography } from "@mui/material";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";
import {
  formatDateHeader,
  groupMessagesByDate,
  type ChatMessage,
} from "../../domain/chatMessage";
import { ChatMessageItem } from "./ChatMessageItem";

interface ChatMessagesProps {
  messages: ChatMessage[];
  loading: boolean;
  currentUserId?: number;
  onDeleteMessage?: (message: ChatMessage) => void;
  emptyTitle?: string;
  emptyHint?: string;
}

const Centered = ({ children }: { children: ReactNode }) => (
  <Box
    sx={{
      height: "100%",
      minHeight: 240,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
    }}
  >
    {children}
  </Box>
);

export const ChatMessages = ({
  messages,
  loading,
  currentUserId,
  onDeleteMessage,
  emptyTitle = "Nenhuma mensagem ainda",
  emptyHint = "Envie a primeira mensagem para sua rede.",
}: ChatMessagesProps) => {
  const colors = useSurfaceColors();
  const containerRef = useRef<HTMLDivElement>(null);

  const groupedMessages = useMemo(
    () => groupMessagesByDate(messages),
    [messages],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [messages.length, loading]);

  if (loading) {
    return (
      <Centered>
        <Stack spacing={1.5} alignItems="center">
          <CircularProgress size={32} sx={{ color: COLORS.brand }} />
          <Typography variant="body2" sx={{ color: colors.textSecondary }}>
            Carregando mensagens...
          </Typography>
        </Stack>
      </Centered>
    );
  }

  if (messages.length === 0) {
    return (
      <Centered>
        <Stack spacing={1} alignItems="center">
          <ForumOutlinedIcon
            aria-hidden
            sx={{ fontSize: 40, color: colors.actionIcon }}
          />
          <Typography sx={{ fontWeight: 600, color: colors.textPrimary }}>
            {emptyTitle}
          </Typography>
          <Typography variant="body2" sx={{ color: colors.textSecondary }}>
            {emptyHint}
          </Typography>
        </Stack>
      </Centered>
    );
  }

  return (
    <Box
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label="Mensagens"
      sx={{
        height: "100%",
        overflowY: "auto",
        px: { xs: 2, sm: 3 },
        "&:focus-visible": {
          outline: `2px solid ${COLORS.brand}`,
          outlineOffset: -2,
        },
      }}
    >
      {groupedMessages.map((group) => (
        <Box
          key={group.date}
          component="section"
          aria-label={formatDateHeader(group.date)}
        >
          <Box
            aria-hidden
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              my: 2,
              "&::before, &::after": {
                content: '""',
                flex: 1,
                height: "1px",
                bgcolor: colors.border,
              },
            }}
          >
            <Typography
              component="span"
              sx={{
                px: 1.25,
                py: 0.25,
                fontSize: 12,
                fontWeight: 600,
                borderRadius: 1,
                bgcolor: colors.actionBg,
                color: colors.textSecondary,
              }}
            >
              {formatDateHeader(group.date)}
            </Typography>
          </Box>
          <Box component="ul" sx={{ m: 0, p: 0 }}>
            {group.messages.map((message) => (
              <ChatMessageItem
                key={message.id}
                message={message}
                isOwn={currentUserId === message.sender.id}
                onDelete={onDeleteMessage}
              />
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
};
