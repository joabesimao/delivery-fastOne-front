import type { FleetRecord } from "@/features/fleet";
import { isoToDateOnly, todayIsoDate } from "@/shared/lib/date/dateOnly";
import {
  formatCurrencyFromNumber,
  parseCurrencyToNumber,
} from "@/shared/lib/masks";

const MAX_PRICE_PER_LITER = 9_999_999;
const MAX_TOTAL_VALUE = 99_999_999;

export interface FuelRefill extends FleetRecord {
  id: number;
  km: number;
  previousKm: number | null;
  kmDriven: number | null;
  liters: number;
  pricePerLiter: number | null;
  totalValue: number;
  refillDate: string;
}

export interface FuelRefillInput {
  vehicleId: number;
  deliverymanId: number;
  km: number;
  liters: number;
  pricePerLiter: number;
  totalValue: number;
  refillDate: string;
}

export interface FuelRefillFormValues {
  vehicleId: string;
  deliverymanId: string;
  km: string;
  liters: string;
  pricePerLiter: string;
  totalValue: string;
  refillDate: string;
}

export type FuelRefillFormErrors = Partial<
  Record<keyof FuelRefillFormValues, string>
>;

export const computeTotalValue = (
  liters: string,
  pricePerLiter: string,
): string => {
  const milli = Math.round(parseCurrencyToNumber(pricePerLiter) * 1000);
  const centiLiters = Math.round(Number(liters) * 100);
  if (!liters || !(milli > 0) || !(centiLiters > 0)) return "";
  const cents = Math.floor((milli * centiLiters + 500) / 1000);
  return cents > 0 ? formatCurrencyFromNumber(cents / 100) : "";
};

export const fuelConsumption = (refill: FuelRefill): string => {
  if (refill.kmDriven === null || !refill.liters) return "—";
  return `${(refill.kmDriven / refill.liters).toFixed(2)} km/l`;
};

export const emptyFuelRefillForm = (): FuelRefillFormValues => ({
  vehicleId: "",
  deliverymanId: "",
  km: "",
  liters: "",
  pricePerLiter: "",
  totalValue: "",
  refillDate: todayIsoDate(),
});

export const toFuelRefillFormValues = (
  refill: FuelRefill,
): FuelRefillFormValues => ({
  vehicleId: String(refill.vehicleId),
  deliverymanId: String(refill.deliverymanId),
  km: String(refill.km),
  liters: String(refill.liters),
  pricePerLiter:
    refill.pricePerLiter === null
      ? ""
      : formatCurrencyFromNumber(refill.pricePerLiter, 3),
  totalValue: formatCurrencyFromNumber(refill.totalValue),
  refillDate: isoToDateOnly(refill.refillDate),
});

export const validateFuelRefillForm = (
  values: FuelRefillFormValues,
): FuelRefillFormErrors => {
  const errors: FuelRefillFormErrors = {};
  if (!values.vehicleId) errors.vehicleId = "Selecione o veículo.";
  if (!values.deliverymanId) errors.deliverymanId = "Selecione o entregador.";
  if (!values.km || Number(values.km) <= 0)
    errors.km = "Informe o km do abastecimento.";
  if (!values.liters || Number(values.liters) <= 0)
    errors.liters = "Informe os litros abastecidos.";
  const pricePerLiter = parseCurrencyToNumber(values.pricePerLiter);
  if (!(pricePerLiter > 0)) errors.pricePerLiter = "Informe o preço do litro.";
  else if (pricePerLiter > MAX_PRICE_PER_LITER)
    errors.pricePerLiter = "Preço do litro acima do permitido.";
  const totalValue = parseCurrencyToNumber(values.totalValue);
  if (!(totalValue > 0)) errors.totalValue = "Informe o valor pago.";
  else if (totalValue > MAX_TOTAL_VALUE)
    errors.totalValue = "Valor pago acima do permitido.";
  if (!values.refillDate)
    errors.refillDate = "Informe a data do abastecimento.";
  return errors;
};

export const toFuelRefillInput = (
  values: FuelRefillFormValues,
): FuelRefillInput => ({
  vehicleId: Number(values.vehicleId),
  deliverymanId: Number(values.deliverymanId),
  km: Number(values.km),
  liters: Number(values.liters),
  pricePerLiter: parseCurrencyToNumber(values.pricePerLiter),
  totalValue: parseCurrencyToNumber(values.totalValue),
  refillDate: values.refillDate,
});
