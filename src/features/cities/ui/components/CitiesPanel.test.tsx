import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { City } from "../../domain/city";
import CitiesPanel from "./CitiesPanel";

const cities: City[] = [
  { id: 1, name: "Fortaleza" },
  { id: 2, name: "São Paulo" },
];

const renderPanel = (
  overrides: Partial<Parameters<typeof CitiesPanel>[0]> = {},
) => {
  const props: Parameters<typeof CitiesPanel>[0] = {
    cities,
    search: "",
    loading: false,
    error: null,
    busyCityId: null,
    onSearchChange: vi.fn(),
    onCreate: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    ...overrides,
  };
  render(<CitiesPanel {...props} />);
  return props;
};

describe("CitiesPanel", () => {
  it("repassa a cidade para onDelete", () => {
    const props = renderPanel();
    fireEvent.click(screen.getAllByRole("button", { name: "Deletar" })[0]);
    expect(props.onDelete).toHaveBeenCalledWith(cities[0]);
  });

  it("esconde deletar quando a página não permite excluir", () => {
    renderPanel({ onDelete: undefined });
    expect(screen.getAllByRole("button", { name: "Editar" })).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Deletar" })).toBeNull();
  });

  it("filtra pela busca sem diferenciar acentos", () => {
    renderPanel({ search: "sao" });
    expect(screen.getByText("São Paulo")).toBeTruthy();
    expect(screen.queryByText("Fortaleza")).toBeNull();
  });

  it("abre o cadastro pelo botão", () => {
    const props = renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Cadastrar cidade" }));
    expect(props.onCreate).toHaveBeenCalled();
  });
});
