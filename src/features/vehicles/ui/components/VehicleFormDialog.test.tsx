import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Vehicle } from "../../domain/vehicle";
import VehicleFormDialog from "./VehicleFormDialog";

const vehicle: Vehicle = {
  id: 4,
  plate: "ABC1D23",
  model: "CG 160",
  brand: "Honda",
  deliverymanId: null,
};

const renderDialog = (current: Vehicle | null) => {
  const onSubmit = vi.fn().mockResolvedValue(true);
  render(
    <VehicleFormDialog
      open
      busy={false}
      vehicle={current}
      deliverymen={[]}
      onSubmit={onSubmit}
      onClose={vi.fn()}
    />,
  );
  return onSubmit;
};

describe("VehicleFormDialog", () => {
  it("abre o cadastro vazio com botão Confirmar", () => {
    renderDialog(null);
    expect(
      screen.getByRole("dialog", { name: "Cadastro de veículo" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Confirmar" })).toBeTruthy();
    expect(screen.getByPlaceholderText("Ex.: ABC1D23")).toHaveProperty(
      "value",
      "",
    );
  });

  it("abre a edição preenchida e envia os dados normalizados", async () => {
    const onSubmit = renderDialog(vehicle);
    expect(screen.getByRole("dialog", { name: "Editar veículo" })).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText("Ex.: CG 160"), {
      target: { value: " Titan " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        plate: "ABC1D23",
        model: "Titan",
        brand: "Honda",
        deliverymanId: undefined,
      }),
    );
  });

  it("não envia sem placa e modelo", async () => {
    const onSubmit = renderDialog(null);
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(await screen.findByText("Informe a placa do veículo.")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
