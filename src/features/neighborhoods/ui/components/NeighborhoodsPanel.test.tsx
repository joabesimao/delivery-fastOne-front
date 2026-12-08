import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Neighborhood } from "../../domain/neighborhood";
import NeighborhoodsPanel from "./NeighborhoodsPanel";

const neighborhoods: Neighborhood[] = [
  { id: 1, name: "Centro", cityId: 1, cityName: "Fortaleza" },
  { id: 2, name: "Mutirão", cityId: 2, cityName: "Cascavel" },
];

const cities = [
  { id: 1, name: "Fortaleza" },
  { id: 2, name: "Cascavel" },
];

const renderPanel = (cityId: string) =>
  render(
    <NeighborhoodsPanel
      neighborhoods={neighborhoods}
      cities={cities}
      filters={{ search: "", cityId }}
      loading={false}
      error={null}
      busyNeighborhoodId={null}
      onFiltersChange={vi.fn()}
      onCreate={vi.fn()}
      onEdit={vi.fn()}
    />,
  );

describe("NeighborhoodsPanel", () => {
  it("mostra só os bairros da cidade filtrada", () => {
    renderPanel("2");
    expect(screen.getByText("Mutirão")).toBeTruthy();
    expect(screen.queryByText("Centro")).toBeNull();
  });

  it("ignora filtro de cidade que não existe mais", () => {
    renderPanel("99");
    expect(screen.getByText("Centro")).toBeTruthy();
    expect(screen.getByText("Mutirão")).toBeTruthy();
  });
});
