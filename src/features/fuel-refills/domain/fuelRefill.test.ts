import { afterEach, describe, expect, it, vi } from "vitest";
import {
  computeTotalValue,
  emptyFuelRefillForm,
  fuelConsumption,
  toFuelRefillFormValues,
  toFuelRefillInput,
  validateFuelRefillForm,
  type FuelRefill,
  type FuelRefillFormValues,
} from "./fuelRefill";

const refill = (overrides: Partial<FuelRefill> = {}): FuelRefill => ({
  id: 1,
  vehicleId: 2,
  deliverymanId: 3,
  km: 12500,
  previousKm: 12000,
  kmDriven: 500,
  liters: 40,
  pricePerLiter: 5.5,
  totalValue: 220,
  refillDate: "2025-03-10T00:00:00.000Z",
  vehicle: null,
  deliveryman: null,
  ...overrides,
});

const form = (
  overrides: Partial<FuelRefillFormValues> = {},
): FuelRefillFormValues => ({
  vehicleId: "2",
  deliverymanId: "3",
  km: "12500",
  liters: "40",
  pricePerLiter: "5,500",
  totalValue: "220,00",
  refillDate: "2025-03-10",
  ...overrides,
});

describe("computeTotalValue", () => {
  it("multiplica litros por preço arredondando os centavos", () => {
    expect(computeTotalValue("40", "5,500")).toBe("220,00");
    expect(computeTotalValue("5", "6,199")).toBe("31,00");
    expect(computeTotalValue("10", "6,005")).toBe("60,05");
    expect(computeTotalValue("1", "1,005")).toBe("1,01");
    expect(computeTotalValue("30", "5,333")).toBe("159,99");
  });

  it("retorna vazio quando falta algum valor", () => {
    expect(computeTotalValue("", "5,000")).toBe("");
    expect(computeTotalValue("10", "")).toBe("");
  });

  it("retorna vazio para valores zero, negativos ou não numéricos", () => {
    expect(computeTotalValue("0", "5,000")).toBe("");
    expect(computeTotalValue("-1", "5,000")).toBe("");
    expect(computeTotalValue("abc", "5,000")).toBe("");
    expect(computeTotalValue("10", "0,000")).toBe("");
  });
});

describe("fuelConsumption", () => {
  it("calcula km/l com duas casas", () => {
    expect(fuelConsumption(refill({ kmDriven: 500, liters: 40 }))).toBe(
      "12.50 km/l",
    );
  });

  it("retorna traço quando kmDriven é null", () => {
    expect(fuelConsumption(refill({ kmDriven: null }))).toBe("—");
  });

  it("retorna traço quando litros é zero, evitando divisão por zero", () => {
    expect(fuelConsumption(refill({ liters: 0 }))).toBe("—");
  });

  it("aceita kmDriven zero", () => {
    expect(fuelConsumption(refill({ kmDriven: 0 }))).toBe("0.00 km/l");
  });
});

describe("emptyFuelRefillForm", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("começa vazio com a data de hoje", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-03-15T12:00:00.000Z"));

    expect(emptyFuelRefillForm()).toEqual({
      vehicleId: "",
      deliverymanId: "",
      km: "",
      liters: "",
      pricePerLiter: "",
      totalValue: "",
      refillDate: "2025-03-15",
    });
  });
});

describe("toFuelRefillFormValues", () => {
  it("converte números em strings e ISO em data simples", () => {
    expect(toFuelRefillFormValues(refill())).toEqual(form());
  });

  it("preserva o preço com três casas no ida e volta", () => {
    const values = toFuelRefillFormValues(
      refill({ pricePerLiter: 6.199, totalValue: 31 }),
    );
    expect(values.pricePerLiter).toBe("6,199");
    expect(values.totalValue).toBe("31,00");
    expect(toFuelRefillInput(values)).toMatchObject({
      pricePerLiter: 6.199,
      totalValue: 31,
    });
  });

  it("usa string vazia quando pricePerLiter é null", () => {
    expect(
      toFuelRefillFormValues(refill({ pricePerLiter: null })).pricePerLiter,
    ).toBe("");
  });
});

describe("validateFuelRefillForm", () => {
  it("aceita formulário válido", () => {
    expect(validateFuelRefillForm(form())).toEqual({});
  });

  it("exige todos os campos quando vazio", () => {
    expect(
      validateFuelRefillForm(
        form({
          vehicleId: "",
          deliverymanId: "",
          km: "",
          liters: "",
          pricePerLiter: "",
          totalValue: "",
          refillDate: "",
        }),
      ),
    ).toEqual({
      vehicleId: "Selecione o veículo.",
      deliverymanId: "Selecione o entregador.",
      km: "Informe o km do abastecimento.",
      liters: "Informe os litros abastecidos.",
      pricePerLiter: "Informe o preço do litro.",
      totalValue: "Informe o valor pago.",
      refillDate: "Informe a data do abastecimento.",
    });
  });

  it("rejeita preço e total zerados ou acima do limite", () => {
    expect(
      Object.keys(
        validateFuelRefillForm(
          form({ pricePerLiter: "0,000", totalValue: "0,00" }),
        ),
      ).sort(),
    ).toEqual(["pricePerLiter", "totalValue"]);
    const errors = validateFuelRefillForm(
      form({ pricePerLiter: "10.000.000,000", totalValue: "100.000.000,00" }),
    );
    expect(errors.pricePerLiter).toBe("Preço do litro acima do permitido.");
    expect(errors.totalValue).toBe("Valor pago acima do permitido.");
  });

  it("rejeita valores numéricos zero ou negativos", () => {
    const errors = validateFuelRefillForm(
      form({ km: "0", liters: "-1", pricePerLiter: "0", totalValue: "-5" }),
    );

    expect(Object.keys(errors).sort()).toEqual([
      "km",
      "liters",
      "pricePerLiter",
      "totalValue",
    ]);
  });
});

describe("toFuelRefillInput", () => {
  it("converte strings em números e mantém a data civil", () => {
    expect(toFuelRefillInput(form())).toEqual({
      vehicleId: 2,
      deliverymanId: 3,
      km: 12500,
      liters: 40,
      pricePerLiter: 5.5,
      totalValue: 220,
      refillDate: "2025-03-10",
    });
    expect(
      toFuelRefillInput(
        form({ pricePerLiter: "6,199", totalValue: "1.031,50" }),
      ),
    ).toMatchObject({ pricePerLiter: 6.199, totalValue: 1031.5 });
  });
});
