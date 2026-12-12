import { Chip } from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  DELIVERY_STATUS_LABEL,
  type DeliveryStatus,
} from "../../domain/delivery";
import { DELIVERY_STATUS_COLOR } from "./deliveryStatusColor";

const DeliveryStatusChip = ({ status }: { status: DeliveryStatus }) => {
  const color = DELIVERY_STATUS_COLOR[status];
  return (
    <Chip
      label={DELIVERY_STATUS_LABEL[status]}
      size="small"
      sx={{ bgcolor: alpha(color, 0.14), color, fontWeight: 700 }}
    />
  );
};

export default DeliveryStatusChip;
