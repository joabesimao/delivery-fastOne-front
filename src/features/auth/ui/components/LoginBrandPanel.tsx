import { Box, Stack, Typography } from "@mui/material";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import LoginBrandMark from "./LoginBrandMark";
import { brandHeadingColor, brandSoftColor } from "./loginColors";

const HIGHLIGHTS = [
  "Pedidos em tempo real",
  "Controle de frota e abastecimento",
  "Chat com entregadores",
];

const LoginBrandPanel = () => (
  <Stack
    component="section"
    aria-label="Apresentação do fastOne"
    sx={{
      display: { xs: "none", md: "flex" },
      justifyContent: "space-between",
      px: { md: 6, lg: 9 },
      py: 6,
      position: "relative",
      zIndex: 1,
    }}
  >
    <LoginBrandMark />

    <Stack spacing={2} sx={{ maxWidth: 480 }}>
      <Typography
        variant="h1"
        component="p"
        sx={(theme) => ({
          fontSize: { md: 34, lg: 40 },
          lineHeight: 1.15,
          color: brandHeadingColor(theme),
        })}
      >
        Suas entregas,
        <Box component="span" sx={{ display: "block", color: "primary.main" }}>
          no controle e no prazo
        </Box>
      </Typography>
      <Box
        aria-hidden
        sx={{ width: 56, height: 4, borderRadius: 2, bgcolor: "primary.main" }}
      />
      <Typography
        sx={{ fontSize: 18, lineHeight: 1.5, color: "text.secondary" }}
      >
        Pedidos, entregadores, frota e clientes de todas as filiais em um só
        lugar.
      </Typography>
      <Stack component="ul" spacing={1.5} sx={{ m: 0, mt: 1.5, p: 0 }}>
        {HIGHLIGHTS.map((highlight) => (
          <Stack
            key={highlight}
            component="li"
            direction="row"
            spacing={1.5}
            alignItems="center"
            sx={{ listStyle: "none", fontSize: 15, color: "text.primary" }}
          >
            <Box
              aria-hidden
              sx={(theme) => ({
                width: 28,
                height: 28,
                flexShrink: 0,
                borderRadius: 1.5,
                display: "grid",
                placeItems: "center",
                color: "primary.main",
                bgcolor: brandSoftColor(theme),
              })}
            >
              <CheckRoundedIcon sx={{ fontSize: 16 }} />
            </Box>
            <span>{highlight}</span>
          </Stack>
        ))}
      </Stack>
    </Stack>

    <Typography variant="caption" color="text.secondary">
      © {new Date().getFullYear()} fastOne
    </Typography>
  </Stack>
);

export default LoginBrandPanel;
