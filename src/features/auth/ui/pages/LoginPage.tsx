import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  IconButton,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import { ROUTES } from "@/shared/config/routes";
import { COLORS } from "@/shared/theme/colors";
import useThemeMode from "@/shared/theme/useThemeMode";
import { useLogin } from "../../application/useLogin";
import LoginBrandMark from "../components/LoginBrandMark";
import LoginBrandPanel from "../components/LoginBrandPanel";
import { brandHeadingColor, brandSoftColor } from "../components/loginColors";
import LoginForm from "../components/LoginForm";

const LoginPage = () => {
  const navigate = useNavigate();
  const { mode, toggleMode } = useThemeMode();
  const isDark = mode === "dark";
  const { login, loading, error } = useLogin(() =>
    navigate(ROUTES.dashboardReports, { replace: true }),
  );

  return (
    <Box
      component="main"
      sx={{
        minHeight: ["100vh", "100dvh"],
        position: "relative",
        overflow: "hidden",
        bgcolor: "background.default",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
      }}
    >
      <Box
        aria-hidden
        sx={{
          display: { xs: "none", md: "block" },
          position: "absolute",
          right: -90,
          bottom: -90,
          width: 260,
          height: 260,
          borderRadius: "50%",
          bgcolor: isDark ? COLORS.sidebarBgDark : COLORS.navy,
        }}
      />
      <Box
        aria-hidden
        sx={{
          display: { xs: "none", md: "block" },
          position: "absolute",
          left: -60,
          top: -60,
          width: 160,
          height: 160,
          borderRadius: "50%",
          border: "18px solid",
          borderColor: brandSoftColor,
        }}
      />

      <IconButton
        onClick={toggleMode}
        aria-label="Alternar tema"
        sx={{ position: "absolute", top: 16, right: 16, zIndex: 2 }}
      >
        {isDark ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
      </IconButton>

      <LoginBrandPanel />

      <Box
        sx={{
          display: "grid",
          placeItems: "center",
          px: { xs: 2, sm: 3, md: 6 },
          py: { xs: 4, md: 6 },
          position: "relative",
          zIndex: 1,
        }}
      >
        <Stack spacing={3} sx={{ width: "100%", maxWidth: 460 }}>
          <Box
            sx={{
              display: { xs: "flex", md: "none" },
              justifyContent: "center",
            }}
          >
            <LoginBrandMark />
          </Box>

          <Paper
            elevation={0}
            sx={{
              borderRadius: 6,
              px: { xs: 3, sm: 4 },
              py: { xs: 3.5, sm: 4.5 },
              boxShadow: isDark
                ? "0 4px 24px rgba(0, 0, 0, 0.45)"
                : "0 4px 24px rgba(0, 52, 89, 0.08)",
            }}
          >
            <Stack spacing={2.75}>
              <Box sx={{ textAlign: "center" }}>
                <Typography
                  variant="h2"
                  component="h1"
                  sx={{
                    fontSize: 22,
                    fontWeight: 700,
                    letterSpacing: 0,
                    color: brandHeadingColor,
                  }}
                >
                  Bem-vindo(a) de volta
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.75, fontSize: 15 }}
                >
                  Faça login para acessar o painel
                </Typography>
              </Box>

              {error && <Alert severity="error">{error}</Alert>}

              <LoginForm
                loading={loading}
                onSubmit={(credentials) => void login(credentials)}
              />

              <Stack
                direction="row"
                spacing={0.75}
                alignItems="center"
                justifyContent="center"
              >
                <ShieldOutlinedIcon
                  aria-hidden
                  sx={{ fontSize: 16, color: "success.main" }}
                />
                <Typography variant="caption" color="text.secondary">
                  Acesso seguro e protegido
                </Typography>
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      </Box>
    </Box>
  );
};

export default LoginPage;
