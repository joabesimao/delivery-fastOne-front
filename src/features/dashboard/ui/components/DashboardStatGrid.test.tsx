import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { DashboardMetrics } from "../../domain/dashboardMetrics";
import DashboardStatGrid from "./DashboardStatGrid";

const metrics = (
  overrides: Partial<DashboardMetrics> = {},
): DashboardMetrics => ({
  clients: 12,
  deliverymen: 3,
  activeDeliveries: 4,
  deliveredRevenue: 90,
  deliveredRevenuePreviousPeriod: 100,
  cities: 2,
  neighborhoods: 5,
  ...overrides,
});

const tile = (label: string) =>
  within(screen.getByRole("group", { name: label }));

describe("DashboardStatGrid", () => {
  it("mostra os indicadores e a variação da receita", () => {
    render(<DashboardStatGrid metrics={metrics()} loading={false} />);

    expect(tile("Entregas em andamento").getByText("4")).toBeTruthy();
    expect(tile("Clientes").getByText("12")).toBeTruthy();
    expect(tile("Receita entregue").getByText("-10.0%")).toBeTruthy();
    expect(
      tile("Receita entregue").getByText("vs. período anterior"),
    ).toBeTruthy();
  });

  it("sem período anterior não mostra variação", () => {
    render(
      <DashboardStatGrid
        metrics={metrics({ deliveredRevenuePreviousPeriod: null })}
        loading={false}
      />,
    );

    expect(tile("Receita entregue").getByText("no período")).toBeTruthy();
    expect(tile("Receita entregue").queryByText(/%$/)).toBeNull();
  });

  it("mostra traço enquanto não há métricas", () => {
    render(<DashboardStatGrid metrics={undefined} loading={false} />);

    expect(tile("Bairros atendidos").getByText("—")).toBeTruthy();
  });
});
