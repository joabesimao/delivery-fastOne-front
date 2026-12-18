import { COLORS } from "@/shared/theme/colors";
import type { DeliveryStatus } from "../../domain/delivery";

export const DELIVERY_STATUS_COLOR: Record<DeliveryStatus, string> = {
  actived: COLORS.warning,
  delivered: COLORS.info,
  finished: COLORS.success,
  canceled: COLORS.danger,
};

export const deliveryStatusChartColor = (
  status: DeliveryStatus,
  isDark: boolean,
) =>
  isDark && status === "actived"
    ? COLORS.warningHover
    : DELIVERY_STATUS_COLOR[status];
