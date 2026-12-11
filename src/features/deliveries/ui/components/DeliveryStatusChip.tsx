import { Chip } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { COLORS } from "@/shared/theme/colors";
import {
  DELIVERY_STATUS_LABEL,
  type DeliveryStatus,
} from "../../domain/delivery";

const STATUS_COLOR: Record<DeliveryStatus, string> = {
  actived: COLORS.warning,
  delivered: COLORS.info,
  finished: COLORS.success,
};

const DeliveryStatusChip = ({ status }: { status: DeliveryStatus }) => {
  const color = STATUS_COLOR[status];
  return (
    <Chip
      label={DELIVERY_STATUS_LABEL[status]}
      size="small"
      sx={{ bgcolor: alpha(color, 0.14), color, fontWeight: 700 }}
    />
  );
};

export default DeliveryStatusChip;
