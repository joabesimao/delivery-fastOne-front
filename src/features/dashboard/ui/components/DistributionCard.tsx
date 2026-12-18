import { Box } from "@mui/material";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";
import ProportionBars, {
  type ProportionItem,
} from "@/shared/ui/charts/ProportionBars";
import SurfaceCard from "@/shared/ui/data-table/SurfaceCard";

const MAX_ITEMS = 6;

interface DistributionCardProps {
  title: string;
  description: string;
  items: ProportionItem[];
}

const DistributionCard = ({
  title,
  description,
  items,
}: DistributionCardProps) => {
  const colors = useSurfaceColors();
  const shown = items.slice(0, MAX_ITEMS);
  const rest = items.slice(MAX_ITEMS);
  const restTotal = rest.reduce((sum, item) => sum + item.value, 0);
  const visible =
    restTotal > 0
      ? [
          ...shown,
          {
            key: "__others",
            label: `Outros (${rest.length})`,
            value: restTotal,
            color: colors.textSecondary,
          },
        ]
      : shown;

  return (
    <SurfaceCard title={title} description={description}>
      <Box px={3} py={2.5}>
        {visible.length === 0 ? (
          <Box
            py={4}
            textAlign="center"
            sx={{ fontSize: 14, color: colors.textSecondary }}
          >
            Nenhum dado disponível.
          </Box>
        ) : (
          <ProportionBars items={visible} unit="entrega(s)" />
        )}
      </Box>
    </SurfaceCard>
  );
};

export default DistributionCard;
