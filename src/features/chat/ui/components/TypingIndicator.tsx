import { Box, Typography } from "@mui/material";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";

interface TypingIndicatorProps {
  userName?: string;
}

export const TypingIndicator = ({ userName }: TypingIndicatorProps) => {
  const colors = useSurfaceColors();

  return (
    <Box
      sx={{
        display: "flex",
        gap: 1,
        alignItems: "center",
        color: colors.textSecondary,
      }}
    >
      <Typography variant="caption">
        {userName || "Alguém"} está digitando
      </Typography>
      <Box
        aria-hidden
        sx={{
          display: "flex",
          gap: 0.5,
          "@keyframes chatTyping": {
            "0%, 60%, 100%": { transform: "translateY(0)" },
            "30%": { transform: "translateY(-4px)" },
          },
          "& > span": {
            width: 6,
            height: 6,
            borderRadius: "50%",
            bgcolor: "currentColor",
            animation: "chatTyping 1.4s infinite",
            "@media (prefers-reduced-motion: reduce)": { animation: "none" },
          },
          "& > span:nth-of-type(2)": { animationDelay: "0.2s" },
          "& > span:nth-of-type(3)": { animationDelay: "0.4s" },
        }}
      >
        <span />
        <span />
        <span />
      </Box>
    </Box>
  );
};
