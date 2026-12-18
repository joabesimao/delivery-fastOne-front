import { useState } from "react";
import {
  Avatar,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import MoreHorizRoundedIcon from "@mui/icons-material/MoreHorizRounded";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";
import {
  formatMessageTime,
  toChatImageSrc,
  type ChatMessage,
} from "../../domain/chatMessage";

interface ChatMessageItemProps {
  message: ChatMessage;
  isOwn: boolean;
  onDelete?: (message: ChatMessage) => void;
}

export const ChatMessageItem = ({
  message,
  isOwn,
  onDelete,
}: ChatMessageItemProps) => {
  const colors = useSurfaceColors();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const imageSource = toChatImageSrc(
    message.imageBase64,
    message.imageMimeType,
  );
  const senderName = message.sender.name || "Usuário";
  const otherBubbleBg = colors.isDark ? "#1F2937" : "#F1F3F9";

  return (
    <Box
      component="li"
      sx={{
        listStyle: "none",
        display: "flex",
        justifyContent: isOwn ? "flex-end" : "flex-start",
        mb: 2,
        "@keyframes chatMessageIn": {
          from: { opacity: 0, transform: "translateY(6px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        animation: "chatMessageIn 0.25s ease-out",
        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
      }}
    >
      <Box
        sx={{
          display: "flex",
          gap: 1.25,
          flexDirection: isOwn ? "row-reverse" : "row",
          alignItems: "flex-end",
          maxWidth: { xs: "92%", sm: "75%", md: "60%" },
        }}
      >
        <Avatar
          aria-hidden
          sx={{
            width: 32,
            height: 32,
            fontSize: 13,
            fontWeight: 600,
            bgcolor: isOwn ? COLORS.brand : COLORS.navy,
            flexShrink: 0,
          }}
        >
          {senderName.charAt(0).toUpperCase()}
        </Avatar>

        <Box minWidth={0}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.75,
              mb: 0.5,
              flexDirection: isOwn ? "row-reverse" : "row",
              fontSize: 12,
              color: colors.textSecondary,
            }}
          >
            <Typography
              component="span"
              sx={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary }}
            >
              {senderName}
            </Typography>
            <span>
              {message.unitStore?.name || "Loja"} ·{" "}
              {formatMessageTime(message.createdAt)}
            </span>
            {isOwn && onDelete && (
              <>
                <IconButton
                  size="small"
                  aria-label="Ações da mensagem"
                  aria-haspopup="menu"
                  onClick={(event) => setAnchorEl(event.currentTarget)}
                  sx={{ p: 0.25, color: colors.actionIcon }}
                >
                  <MoreHorizRoundedIcon fontSize="small" />
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={() => setAnchorEl(null)}
                >
                  <MenuItem
                    onClick={() => {
                      setAnchorEl(null);
                      onDelete(message);
                    }}
                    sx={{ color: COLORS.danger, fontSize: 14 }}
                  >
                    Excluir mensagem
                  </MenuItem>
                </Menu>
              </>
            )}
          </Box>

          <Box
            sx={{
              px: 1.5,
              py: 1.25,
              bgcolor: isOwn ? COLORS.brand : otherBubbleBg,
              color: isOwn ? COLORS.white : colors.textPrimary,
              borderRadius: 2,
              borderBottomRightRadius: isOwn ? 4 : undefined,
              borderBottomLeftRadius: isOwn ? undefined : 4,
            }}
          >
            {message.text && (
              <Typography
                variant="body2"
                sx={{
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  mb: imageSource ? 1 : 0,
                }}
              >
                {message.text}
              </Typography>
            )}
            {imageSource && (
              <Box
                component="img"
                src={imageSource}
                alt={`Imagem enviada por ${senderName}`}
                sx={{
                  width: "100%",
                  maxHeight: 300,
                  objectFit: "cover",
                  borderRadius: 1,
                  display: "block",
                }}
              />
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
