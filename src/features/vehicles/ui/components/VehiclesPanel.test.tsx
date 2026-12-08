import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Vehicle } from "../../domain/vehicle";
import VehiclesPanel from "./VehiclesPanel";

const vehicles: Vehicle[] = [
  {
    id: 1,
    plate: "ABC1D23",
    model: "CG 160",
    brand: "Honda",
    deliverymanId: 7,
  },
  { id: 2, plate: "XYZ9K88", model: "Fazer", brand: null, deliverymanId: null },
];

const deliverymen = [{ id: 7, name: "Ana", lastName: "Souza" }];

const renderPanel = (
  overrides: Partial<Parameters<typeof VehiclesPanel>[0]> = {},
) => {
  const props = {
    vehicles,
    deliverymen,
    search: "",
    loading: false,
    error: null,
    busyVehicleId: null,
    onSearchChange: vi.fn(),
    onCreate: vi.fn(),
    onEdit: vi.fn(),
    ...overrides,
  } as Parameters<typeof VehiclesPanel>[0];
  render(<VehiclesPanel {...props} />);
  return props;
};

describe("VehiclesPanel", () => {
  it("lista os veículos com o nome do entregador", () => {
    renderPanel();
    expect(screen.getByText("Listagem de veículos")).toBeTruthy();
    expect(screen.getByText("ABC1D23")).toBeTruthy();
    expect(screen.getByText("Ana Souza")).toBeTruthy();
  });

  it("abre o cadastro pelo botão", () => {
    const props = renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Cadastrar veículo" }));
    expect(props.onCreate).toHaveBeenCalled();
  });

  it("filtra pela busca e avisa quando nada é encontrado", () => {
    renderPanel({ search: "xyz" });
    expect(screen.queryByText("ABC1D23")).toBeNull();
    expect(screen.getByText("XYZ9K88")).toBeTruthy();
  });

  it("mostra mensagem de busca sem resultado", () => {
    renderPanel({ search: "nada" });
    expect(
      screen.getByText("Nenhum veículo encontrado para a busca."),
    ).toBeTruthy();
  });

  it("repassa a digitação da busca", () => {
    const props = renderPanel();
    fireEvent.change(screen.getByPlaceholderText("Placa, modelo ou marca"), {
      target: { value: "cg" },
    });
    expect(props.onSearchChange).toHaveBeenCalledWith("cg");
  });
});
