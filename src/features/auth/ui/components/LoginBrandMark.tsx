import { Box, Stack, Typography } from "@mui/material";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import { COLORS } from "@/shared/theme/colors";
import { brandHeadingColor } from "./loginColors";

const LoginBrandMark = () => (
  <Stack direction="row" spacing={1.5} alignItems="center">
    <Box
      aria-hidden
      sx={{
        width: 44,
        height: 44,
        borderRadius: 2,
        display: "grid",
        placeItems: "center",
        bgcolor: "primary.main",
        color: COLORS.white,
      }}
    >
      <LocalShippingRoundedIcon />
    </Box>
    <Typography
      component="span"
      sx={(theme) => ({
        fontSize: 22,
        fontWeight: 800,
        color: brandHeadingColor(theme),
      })}
    >
      fastOne
    </Typography>
  </Stack>
);

export default LoginBrandMark;
