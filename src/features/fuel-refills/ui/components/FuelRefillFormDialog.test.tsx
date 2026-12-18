import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
  pricePerLiter: 6.199,
  totalValue: 31,
  refillDate: "2026-12-01T00:00:00.000Z",
};

const vehicleOptions = [
  { value: "1", label: "ABC1D23 — CG 160" },
  { value: "2", label: "XYZ9K88 — Fiat Uno" },
  { value: "3", label: "QWE1R23 — Honda CG" },
];
const deliverymanOptions = [
  { value: "2", label: "Ana Souza" },
  { value: "5", label: "Bia Lima" },
];
const deliverymanByVehicle = new Map([
  ["1", "2"],
  ["2", "5"],
]);

const renderDialog = (current: FuelRefill | null) => {
  const onSubmit = vi.fn().mockResolvedValue(true);
  render(
    <FuelRefillFormDialog
      open
      busy={false}
      refill={current}
      vehicleOptions={vehicleOptions}
      deliverymanOptions={deliverymanOptions}
      deliverymanByVehicle={deliverymanByVehicle}
      onSubmit={onSubmit}
      onClose={vi.fn()}
    />,
  );
  return onSubmit;
};

const chooseOption = (combobox: HTMLElement, option: string) => {
  fireEvent.mouseDown(combobox);
  fireEvent.click(screen.getByRole("option", { name: option }));
};

const selectedText = (combobox: HTMLElement) => combobox.textContent;

describe("FuelRefillFormDialog", () => {
  it("aplica a máscara de três casas no preço e calcula o total arredondado", () => {
    renderDialog(null);
    expect(
      screen.getByRole("dialog", { name: "Lançar abastecimento" }),
    ).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText("Ex.: 8.5"), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByPlaceholderText("0,000"), {
      target: { value: "6199" },
    });
    expect(screen.getByPlaceholderText("0,000")).toHaveProperty(
      "value",
      "6,199",
    );
    expect(screen.getByPlaceholderText("0,00")).toHaveProperty(
      "value",
      "31,00",
    );
  });

  it("envia preço e total como números", async () => {
    const onSubmit = renderDialog(null);
    const [vehicle, deliveryman] = screen.getAllByRole("combobox");
    chooseOption(vehicle, "ABC1D23 — CG 160");
    expect(selectedText(deliveryman)).toBe("Ana Souza");
    fireEvent.change(screen.getByPlaceholderText("Ex.: 12500"), {
      target: { value: "12500" },
    });
    fireEvent.change(screen.getByPlaceholderText("Ex.: 8.5"), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByPlaceholderText("0,000"), {
      target: { value: "6199" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Lançar abastecimento" }),
    );
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      vehicleId: 1,
      deliverymanId: 2,
      liters: 5,
      pricePerLiter: 6.199,
      totalValue: 31,
    });
  });

  it("preenche o entregador do veículo, mantém quando não há e sobrescreve ao trocar", () => {
    renderDialog(null);
    const [vehicle, deliveryman] = screen.getAllByRole("combobox");
    chooseOption(vehicle, "ABC1D23 — CG 160");
    expect(selectedText(deliveryman)).toBe("Ana Souza");
    chooseOption(vehicle, "QWE1R23 — Honda CG");
    expect(selectedText(deliveryman)).toBe("Ana Souza");
    chooseOption(vehicle, "XYZ9K88 — Fiat Uno");
    expect(selectedText(deliveryman)).toBe("Bia Lima");
  });

  it("edita com os dados preenchidos e vírgula, sem trocar o entregador", () => {
    renderDialog(refill);
    expect(
      screen.getByRole("dialog", { name: "Editar abastecimento" }),
    ).toBeTruthy();
    expect(screen.getByPlaceholderText("Ex.: 12500")).toHaveProperty(
      "value",
      "12500",
    );
    expect(screen.getByPlaceholderText("0,000")).toHaveProperty(
      "value",
      "6,199",
    );
    expect(screen.getByPlaceholderText("0,00")).toHaveProperty(
      "value",
      "31,00",
    );
    expect(selectedText(screen.getAllByRole("combobox")[1])).toBe("Ana Souza");
  });
});
