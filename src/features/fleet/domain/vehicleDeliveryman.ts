import type { SelectOption } from "@/shared/ui/form/FormSelectField";

export const deliverymanForVehicle = (
  deliverymanByVehicle: Map<string, string> | undefined,
  deliverymanOptions: SelectOption[],
  vehicleId: string,
): string | undefined => {
  const deliverymanId = deliverymanByVehicle?.get(vehicleId);
  if (!deliverymanId) return undefined;
  return deliverymanOptions.some((o) => o.value === deliverymanId)
    ? deliverymanId
    : undefined;
};
