import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { OilChange } from "../../domain/oilChange";
import OilChangeFormDialog from "./OilChangeFormDialog";

const oilChange: OilChange = {
  id: 3,
  vehicleId: 1,
  deliverymanId: 2,
  vehicle: { plate: "ABC1D23", model: "CG 160" },
  deliveryman: { name: "Ana", lastName: "Souza" },
  km: 12000,
  nextChangeKm: 13000,
  changeDate: "2026-12-01T00:00:00.000Z",
};

const renderDialog = (current: OilChange | null) => {
  const onSubmit = vi.fn().mockResolvedValue(true);
  render(
    <OilChangeFormDialog
      open
      busy={false}
      oilChange={current}
      vehicleOptions={[{ value: "1", label: "ABC1D23 — CG 160" }]}
      deliverymanOptions={[{ value: "2", label: "Ana Souza" }]}
      onSubmit={onSubmit}
      onClose={vi.fn()}
    />,
  );
  return onSubmit;
};

describe("OilChangeFormDialog", () => {
  it("lança uma troca nova e valida os campos obrigatórios", async () => {
    const onSubmit = renderDialog(null);
    expect(
      screen.getByRole("dialog", { name: "Lançar troca de óleo" }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Lançar troca" }));
    expect(await screen.findByText("Selecione o veículo.")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("edita mostrando a prévia da próxima troca", () => {
    renderDialog(oilChange);
    expect(
      screen.getByRole("dialog", { name: "Editar troca de óleo" }),
    ).toBeTruthy();
    expect(screen.getByText("Próxima troca: 13.000 km")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeTruthy();
  });
});
