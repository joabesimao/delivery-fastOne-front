import { useMemo, useState, type ReactNode } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import { UserMenu } from "@/features/auth";
import { FloatingChatWidget } from "@/features/chat";
import { NotificationBell, useNotifications } from "@/features/notifications";
import { GlobalSearch } from "@/features/search";
import { ROUTES } from "@/shared/config/routes";
import { useRefreshActiveQueries } from "@/shared/lib/query/useRefreshActiveQueries";
import { session } from "@/shared/session/session";
import useThemeMode from "@/shared/theme/useThemeMode";
import { buildNavItems } from "./navigation/navItems";
import SideNav, {
  SIDENAV_COLLAPSED_WIDTH,
  SIDENAV_EXPANDED_WIDTH,
} from "./SideNav";
import useRouteTitle from "./useRouteTitle";

const AppShell = ({ children }: { children?: ReactNode }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"), {
    noSsr: true,
  });
  const canHover = !useMediaQuery("(hover: none)", { noSsr: true });
  const isRail = isDesktop && canHover;
  const title = useRouteTitle();
  const isDark = theme.palette.mode === "dark";
  const { mode, toggleMode } = useThemeMode();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sessionUser] = useState(session.getUser);
  const { chatUnreadCount } = useNotifications();
  const { refresh, refreshing } = useRefreshActiveQueries();

  const navItems = useMemo(
    () => buildNavItems(sessionUser.role, chatUnreadCount),
    [sessionUser.role, chatUnreadCount],
  );

  const handleNavigate = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "background.default",
      }}
    >
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          zIndex: (t) => t.zIndex.drawer + 1,
          width: isRail ? `calc(100% - ${SIDENAV_COLLAPSED_WIDTH}px)` : "100%",
          ml: isRail ? `${SIDENAV_COLLAPSED_WIDTH}px` : 0,
          bgcolor: "background.paper",
          color: "text.primary",
          backgroundImage: "none",
          boxShadow: isDark
            ? "0 4px 12px rgba(0,0,0,0.4)"
            : "0 4px 10px rgba(0,0,0,0.06)",
          borderBottom: isDark ? `1px solid ${theme.palette.divider}` : "none",
        }}
      >
        <Toolbar sx={{ minHeight: 72, px: { xs: 1.5, sm: 3 }, gap: 1.25 }}>
          {isRail ? null : (
            <IconButton
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Abrir menu"
            >
              <MenuRoundedIcon />
            </IconButton>
          )}

          <Typography
            component="h1"
            noWrap
            sx={{ fontSize: { xs: 20, md: 24 }, fontWeight: 700, minWidth: 0 }}
          >
            {title}
          </Typography>

          <Box sx={{ flexGrow: 1 }} />

          <GlobalSearch width={240} />

          <Stack direction="row" spacing={0.25} alignItems="center">
            <Tooltip title="Atualizar">
              <span>
                <IconButton
                  aria-label="Atualizar"
                  onClick={() => void refresh()}
                  disabled={refreshing}
                >
                  <RefreshRoundedIcon />
                </IconButton>
              </span>
            </Tooltip>
            <NotificationBell canSendNotice={sessionUser.role === "admin"} />
            <Tooltip title="Configurações">
              <IconButton onClick={() => navigate(ROUTES.visualSettings)}>
                <SettingsOutlinedIcon />
              </IconButton>
            </Tooltip>
            <Tooltip
              title={
                mode === "dark" ? "Ativar modo claro" : "Ativar modo escuro"
              }
            >
              <IconButton onClick={toggleMode}>
                {mode === "dark" ? (
                  <LightModeOutlinedIcon />
                ) : (
                  <DarkModeOutlinedIcon />
                )}
              </IconButton>
            </Tooltip>
            <UserMenu user={sessionUser} />
          </Stack>
        </Toolbar>
      </AppBar>

      {isRail ? (
        <SideNav
          items={navItems}
          pathname={pathname}
          onNavigate={handleNavigate}
        />
      ) : (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{
            zIndex: (t) => t.zIndex.drawer + 3,
            "& .MuiDrawer-paper": {
              width: SIDENAV_EXPANDED_WIDTH,
              boxSizing: "border-box",
              border: "none",
            },
          }}
        >
          <SideNav
            variant="drawer"
            items={navItems}
            pathname={pathname}
            onNavigate={handleNavigate}
          />
        </Drawer>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          pt: "96px",
          px: 3,
          pb: { xs: 3, md: 4 },
        }}
      >
        <Box sx={{ maxWidth: 1600, mx: "auto", width: "100%" }}>
          {children ?? <Outlet />}
        </Box>
      </Box>

      {pathname !== ROUTES.chat && <FloatingChatWidget />}
    </Box>
  );
};

export default AppShell;
