import { Box, Typography } from "@mui/material";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";
import {
  formatMessageDayTime,
  toChatImageSrc,
  type ChatMessage,
} from "../../domain/chatMessage";

const ChatWidgetBubble = ({
  message,
  mine,
}: {
  message: ChatMessage;
  mine: boolean;
}) => {
  const colors = useSurfaceColors();
  const imageUrl = toChatImageSrc(message.imageBase64, message.imageMimeType);
  const senderName = message.sender.name || "Usuário";

  return (
    <Box
      component="li"
      sx={{
        listStyle: "none",
        display: "flex",
        justifyContent: mine ? "flex-end" : "flex-start",
      }}
    >
      <Box
        sx={{
          maxWidth: "85%",
          px: 1.5,
          py: 1,
          borderRadius: 2,
          borderBottomRightRadius: mine ? 4 : undefined,
          borderBottomLeftRadius: mine ? undefined : 4,
          bgcolor: mine ? COLORS.brand : colors.cardBg,
          color: mine ? COLORS.white : colors.textPrimary,
          border: mine ? "none" : `1px solid ${colors.border}`,
        }}
      >
        {!mine && (
          <Typography
            noWrap
            sx={{
              fontSize: 12,
              fontWeight: 600,
              color: colors.isDark ? "#A5B4FC" : COLORS.brand,
              mb: 0.25,
            }}
          >
            {senderName}
          </Typography>
        )}

        {message.text && (
          <Typography
            variant="body2"
            sx={{
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              lineHeight: 1.4,
            }}
          >
            {message.text}
          </Typography>
        )}

        {imageUrl && (
          <Box
            component="img"
            src={imageUrl}
            alt={`Imagem enviada por ${senderName}`}
            sx={{
              mt: message.text ? 0.75 : 0,
              width: "100%",
              borderRadius: 1,
              maxHeight: 260,
              objectFit: "cover",
              display: "block",
            }}
          />
        )}

        <Typography
          sx={{
            display: "block",
            mt: 0.5,
            fontSize: 11,
            lineHeight: 1.2,
            color: mine ? "#E0E7FF" : colors.textSecondary,
          }}
        >
          {message.unitStore?.name || "Loja"} ·{" "}
          {formatMessageDayTime(message.createdAt)}
        </Typography>
      </Box>
    </Box>
  );
};

export default ChatWidgetBubble;
