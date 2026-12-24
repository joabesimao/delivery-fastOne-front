import { alpha, createTheme } from "@mui/material/styles";
import { COLORS } from "./colors";
import type { ThemeMode } from "./ThemeModeContext";

type ThemeTokens = {
  background: string;
  surface: string;
  inputBackground: string;
  inputBorder: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  shadow: string;
};

const lightTokens: ThemeTokens = {
  background: "#E8ECF3",
  surface: "#FFFFFF",
  inputBackground: "#FFFFFF",
  inputBorder: "#D4D9E2",
  border: "#D9DEE7",
  textPrimary: COLORS.ink,
  textSecondary: "#5B6170",
  shadow: "0 1px 2px rgba(16, 24, 40, 0.06), 0 2px 6px rgba(16, 24, 40, 0.08)",
};

const darkTokens: ThemeTokens = {
  background: "#070B14",
  surface: "#131C2E",
  inputBackground: "#0F1726",
  inputBorder: "rgba(148, 163, 184, 0.24)",
  border: "rgba(148, 163, 184, 0.16)",
  textPrimary: "#E5E7EB",
  textSecondary: "#9CA3AF",
  shadow: "0 1px 2px rgba(0, 0, 0, 0.5), 0 4px 12px rgba(0, 0, 0, 0.35)",
};

const getTokens = (mode: ThemeMode) =>
  mode === "dark" ? darkTokens : lightTokens;

const createAppTheme = (mode: ThemeMode) => {
  const tokens = getTokens(mode);
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: COLORS.brand,
        dark: COLORS.brandHover,
        light: COLORS.brandSoft,
        contrastText: "#ffffff",
      },
      secondary: { main: COLORS.navy, contrastText: "#ffffff" },
      info: { main: COLORS.info, dark: COLORS.infoHover },
      success: { main: COLORS.success, contrastText: "#ffffff" },
      warning: { main: COLORS.warning, dark: COLORS.warningHover },
      error: { main: COLORS.danger, dark: COLORS.dangerHover },
      background: {
        default: tokens.background,
        paper: tokens.surface,
      },
      text: {
        primary: tokens.textPrimary,
        secondary: tokens.textSecondary,
      },
      divider: tokens.border,
    },
    shape: {
      borderRadius: 4,
    },
    typography: {
      fontFamily: '"Manrope", "Roboto", "Helvetica Neue", Arial, sans-serif',
      h1: { fontWeight: 800, letterSpacing: -0.75 },
      h2: { fontWeight: 800, letterSpacing: -0.6 },
      h3: { fontWeight: 700, letterSpacing: -0.45 },
      h4: { fontWeight: 700, letterSpacing: -0.35 },
      h5: { fontWeight: 600, letterSpacing: -0.2 },
      h6: { fontWeight: 600, letterSpacing: -0.1 },
      subtitle1: { fontWeight: 600 },
      button: { textTransform: "none", fontWeight: 600 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: {
            colorScheme: mode,
            scrollBehavior: "smooth",
          },
          body: {
            backgroundColor: tokens.background,
            color: tokens.textPrimary,
            transition: "background-color 200ms ease, color 200ms ease",
          },
          "*::-webkit-scrollbar": {
            width: 10,
            height: 10,
          },
          "*::-webkit-scrollbar-track": {
            background: "transparent",
          },
          "*::-webkit-scrollbar-thumb": {
            backgroundColor: isDark
              ? "rgba(148, 163, 184, 0.3)"
              : "rgba(100, 116, 139, 0.28)",
            borderRadius: 999,
            border: "2px solid transparent",
            backgroundClip: "content-box",
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            boxShadow: "none",
            borderBottom: `1px solid ${tokens.border}`,
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundImage: "none",
            backgroundColor: tokens.surface,
            borderRight: `1px solid ${tokens.border}`,
            boxShadow: "none",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            boxShadow: tokens.shadow,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 4,
            border: `1px solid ${tokens.border}`,
            boxShadow: tokens.shadow,
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 4,
            minHeight: 38,
            padding: "6px 16px",
            fontWeight: 600,
            boxShadow: "none",
            "&:hover": { boxShadow: "none" },
          },
          sizeSmall: {
            minHeight: 32,
            padding: "4px 12px",
          },
          containedPrimary: {
            "&:hover": { backgroundColor: COLORS.brandHover },
          },
          outlinedPrimary: {
            borderColor: alpha(COLORS.brand, 0.5),
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 5,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 7,
            fontSize: 14,
            backgroundColor: tokens.inputBackground,
            transition: "border-color 150ms ease, box-shadow 150ms ease",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: tokens.inputBorder,
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: isDark ? "rgba(255,255,255,0.28)" : "#C9C9D0",
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: COLORS.brand,
              borderWidth: 1,
            },
          },
          input: {
            height: "auto",
            paddingTop: 9,
            paddingBottom: 9,
          },
          inputSizeSmall: {
            paddingTop: 9,
            paddingBottom: 9,
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          fullWidth: true,
          variant: "outlined",
          size: "small",
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            color: tokens.textSecondary,
            fontSize: 14,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 4,
            fontWeight: 600,
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: "#0f172a",
            borderRadius: 6,
            fontSize: 12,
            padding: "8px 12px",
            boxShadow: "0 8px 20px rgba(15, 23, 42, 0.22)",
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          root: {
            minHeight: 44,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            minHeight: 44,
            textTransform: "none",
            fontWeight: 600,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 4,
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            textAlign: "center",
            fontSize: 20,
            fontWeight: 600,
            padding: "18px 24px",
            borderBottom: `1px solid ${tokens.border}`,
          },
        },
      },
      MuiDialogContent: {
        styleOverrides: {
          root: {
            padding: "24px",
            ".MuiDialogTitle-root + &": { paddingTop: 24 },
          },
        },
      },
      MuiDialogActions: {
        styleOverrides: {
          root: {
            justifyContent: "center",
            gap: 12,
            padding: "8px 24px 20px",
            "& > :not(style) ~ :not(style)": { marginLeft: 0 },
          },
        },
      },
      MuiTableContainer: {
        styleOverrides: {
          root: {
            borderRadius: 4,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            fontSize: 14,
            borderBottom: `1px solid ${tokens.border}`,
          },
          head: {
            fontSize: 13,
            fontWeight: 700,
            color: tokens.textPrimary,
            backgroundColor: "transparent",
            letterSpacing: 0,
          },
        },
      },
      MuiTablePagination: {
        styleOverrides: {
          selectLabel: { fontSize: 14, color: tokens.textSecondary },
          displayedRows: { fontSize: 14, color: tokens.textSecondary },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 6,
          },
        },
      },
      MuiSkeleton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
          },
        },
      },
    },
  });
};

export default createAppTheme;
