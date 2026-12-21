import { useTheme } from "@mui/material";

const LIGHT = {
  cardBg: "#ffffff",
  border: "#d9dee7",
  label: "#3f4254",
  textPrimary: "#111827",
  textSecondary: "#666670",
  textBody: "#374151",
  inputBg: "#ffffff",
  rowHover: "#f1f4f9",
  actionBg: "#efefef",
  actionHoverBg: "#e4e4e7",
  actionIcon: "#71717a",
  cancelBg: "#f5f5f5",
  cancelHoverBg: "#e4e4e7",
  cancelText: "#5e6278",
};

const DARK: typeof LIGHT = {
  cardBg: "#131c2e",
  border: "rgba(148,163,184,0.16)",
  label: "#d1d5db",
  textPrimary: "#f1f5f9",
  textSecondary: "#9ca3af",
  textBody: "#d1d5db",
  inputBg: "#0f1726",
  rowHover: "#1a2438",
  actionBg: "#1e293b",
  actionHoverBg: "#374151",
  actionIcon: "#9ca3af",
  cancelBg: "#1f2937",
  cancelHoverBg: "#374151",
  cancelText: "#d1d5db",
};

export type SurfaceColors = typeof LIGHT;

export const useSurfaceColors = (): SurfaceColors & { isDark: boolean } => {
  const isDark = useTheme().palette.mode === "dark";
  return { ...(isDark ? DARK : LIGHT), isDark };
};

export const useSurfaceInputSx = () => {
  const { inputBg } = useSurfaceColors();
  return {
    width: "100%",
    "& .MuiOutlinedInput-root": {
      bgcolor: inputBg,
    },
  };
};
