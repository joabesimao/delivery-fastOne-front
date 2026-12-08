export interface Vehicle {
  id: number;
  plate: string;
  model: string;
  brand: string | null;
  deliverymanId: number | null;
}

export const vehicleLabel = (vehicle: Pick<Vehicle, "plate" | "model">) =>
  `${vehicle.plate} — ${vehicle.model}`;

export interface VehicleInput {
  plate: string;
  model: string;
  brand?: string;
  deliverymanId?: number;
}

export interface VehicleFormValues {
  plate: string;
  model: string;
  brand: string;
  deliverymanId: string;
}

export type VehicleFormErrors = Partial<Record<"plate" | "model", string>>;

export const emptyVehicleForm: VehicleFormValues = {
  plate: "",
  model: "",
  brand: "",
  deliverymanId: "",
};

export const toVehicleFormValues = (vehicle: Vehicle): VehicleFormValues => ({
  plate: vehicle.plate,
  model: vehicle.model,
  brand: vehicle.brand ?? "",
  deliverymanId: vehicle.deliverymanId ? String(vehicle.deliverymanId) : "",
});

export const validateVehicleForm = (
  values: VehicleFormValues,
): VehicleFormErrors => {
  const errors: VehicleFormErrors = {};
  if (!values.plate.trim()) errors.plate = "Informe a placa do veículo.";
  if (!values.model.trim()) errors.model = "Informe o modelo do veículo.";
  return errors;
};

export const toVehicleInput = (values: VehicleFormValues): VehicleInput => ({
  plate: values.plate.trim().toUpperCase(),
  model: values.model.trim(),
  brand: values.brand.trim() || undefined,
  deliverymanId: values.deliverymanId
    ? Number(values.deliverymanId)
    : undefined,
});

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const filterVehicles = (vehicles: Vehicle[], search: string) => {
  const term = normalize(search);
  if (!term) return vehicles;
  return vehicles.filter((vehicle) =>
    [vehicle.plate, vehicle.model, vehicle.brand ?? ""].some((value) =>
      normalize(value).includes(term),
    ),
  );
};
