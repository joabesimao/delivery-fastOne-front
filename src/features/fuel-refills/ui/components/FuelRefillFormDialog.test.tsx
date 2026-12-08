import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { FuelRefill } from "../../domain/fuelRefill";
import FuelRefillFormDialog from "./FuelRefillFormDialog";

const refill: FuelRefill = {
  id: 9,
  vehicleId: 1,
  deliverymanId: 2,
  vehicle: { plate: "ABC1D23", model: "CG 160" },
  deliveryman: { name: "Ana", lastName: "Souza" },
  km: 12500,
  previousKm: 12300,
  kmDriven: 200,
  liters: 5,
  pricePerLiter: 6,
  totalValue: 30,
  refillDate: "2026-12-01T00:00:00.000Z",
};

const renderDialog = (current: FuelRefill | null) =>
  render(
    <FuelRefillFormDialog
      open
      busy={false}
      refill={current}
      vehicleOptions={[]}
      deliverymanOptions={[]}
      onSubmit={vi.fn().mockResolvedValue(true)}
      onClose={vi.fn()}
    />,
  );

describe("FuelRefillFormDialog", () => {
  it("lança um abastecimento novo calculando o valor pago", () => {
    renderDialog(null);
    expect(
      screen.getByRole("dialog", { name: "Lançar abastecimento" }),
    ).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText("Ex.: 8.5"), {
      target: { value: "4" },
    });
    fireEvent.change(screen.getByPlaceholderText("Ex.: 6.299"), {
      target: { value: "6.5" },
    });
    expect(screen.getByPlaceholderText("0,00")).toHaveProperty(
      "value",
      "26.00",
    );
  });

  it("edita com os dados preenchidos", () => {
    renderDialog(refill);
    expect(
      screen.getByRole("dialog", { name: "Editar abastecimento" }),
    ).toBeTruthy();
    expect(screen.getByPlaceholderText("Ex.: 12500")).toHaveProperty(
      "value",
      "12500",
    );
  });
});
