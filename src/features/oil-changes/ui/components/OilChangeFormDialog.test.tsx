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
      vehicleOptions={[
        { value: "1", label: "ABC1D23 — CG 160" },
        { value: "2", label: "XYZ9K88 — Fiat Uno" },
        { value: "3", label: "QWE1R23 — Honda CG" },
      ]}
      deliverymanOptions={[
        { value: "2", label: "Ana Souza" },
        { value: "5", label: "Bia Lima" },
      ]}
      deliverymanByVehicle={
        new Map([
          ["1", "2"],
          ["2", "5"],
        ])
      }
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

  it("preenche o entregador do veículo, mantém quando não há e sobrescreve ao trocar", () => {
    renderDialog(null);
    const [vehicle, deliveryman] = screen.getAllByRole("combobox");
    chooseOption(vehicle, "ABC1D23 — CG 160");
    expect(deliveryman.textContent).toBe("Ana Souza");
    chooseOption(vehicle, "QWE1R23 — Honda CG");
    expect(deliveryman.textContent).toBe("Ana Souza");
    chooseOption(vehicle, "XYZ9K88 — Fiat Uno");
    expect(deliveryman.textContent).toBe("Bia Lima");
  });

  it("não troca o entregador ao abrir a edição", () => {
    renderDialog(oilChange);
    expect(screen.getAllByRole("combobox")[1].textContent).toBe("Ana Souza");
  });
});
