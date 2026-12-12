import {
  Avatar,
  Box,
  Button,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import type { RankingItem } from "@/features/deliveries";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";
import SurfaceCard from "@/shared/ui/data-table/SurfaceCard";
import { initialsOf } from "../../domain/dashboardMetrics";

interface TopDeliverymenCardProps {
  ranking: RankingItem[];
  loading: boolean;
  onViewAll: () => void;
}

const TopDeliverymenCard = ({
  ranking,
  loading,
  onViewAll,
}: TopDeliverymenCardProps) => {
  const colors = useSurfaceColors();

  return (
    <SurfaceCard
      title="Top entregadores"
      description="Entregas finalizadas no período"
    >
      <Stack flex={1}>
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: "none", flex: 1 }}>
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <Box component="li" key={index} px={3} py={1.5}>
                <Skeleton variant="rounded" height={36} />
              </Box>
            ))
          ) : ranking.length === 0 ? (
            <Typography
              component="li"
              sx={{
                px: 3,
                py: 4,
                textAlign: "center",
                fontSize: 14,
                color: colors.textSecondary,
              }}
            >
              Nenhuma entrega finalizada no período.
            </Typography>
          ) : (
            ranking.map((deliverer, index) => (
              <Stack
                component="li"
                key={deliverer.deliverymanId}
                direction="row"
                spacing={1.5}
                alignItems="center"
                px={3}
                py={1.5}
                sx={{ borderBottom: `1px solid ${colors.border}` }}
              >
                <Typography
                  sx={{
                    width: 24,
                    fontSize: 13,
                    fontWeight: 600,
                    color: colors.textSecondary,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {index + 1}º
                </Typography>
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    fontSize: 13,
                    bgcolor: colors.isDark
                      ? "rgba(67,97,238,0.24)"
                      : COLORS.brandSoft,
                    color: colors.isDark ? "#C7D2FE" : COLORS.brand,
                  }}
                >
                  {initialsOf(deliverer.deliverymanName)}
                </Avatar>
                <Typography
                  noWrap
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: 14,
                    fontWeight: 600,
                    color: colors.textPrimary,
                  }}
                >
                  {deliverer.deliverymanName}
                </Typography>
                <Typography
                  sx={{
                    fontSize: 13,
                    color: colors.textSecondary,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <Box
                    component="strong"
                    sx={{ color: colors.textPrimary, fontSize: 15 }}
                  >
                    {deliverer.totalDeliveries}
                  </Box>{" "}
                  entregas
                </Typography>
              </Stack>
            ))
          )}
        </Box>

        <Box px={2} py={1.5}>
          <Button
            fullWidth
            onClick={onViewAll}
            endIcon={<ArrowForwardRoundedIcon fontSize="small" />}
            sx={{ justifyContent: "space-between", px: 1.5 }}
          >
            Ver ranking completo
          </Button>
        </Box>
      </Stack>
    </SurfaceCard>
  );
};

export default TopDeliverymenCard;
