import { alpha, type Theme } from "@mui/material/styles";
import { COLORS } from "@/shared/theme/colors";

const isDark = (theme: Theme) => theme.palette.mode === "dark";

export const brandHeadingColor = (theme: Theme) =>
  isDark(theme) ? theme.palette.text.primary : COLORS.navy;

export const brandSoftColor = (theme: Theme) =>
  isDark(theme) ? alpha(theme.palette.primary.main, 0.18) : COLORS.brandSoft;
