import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import type { Delivery } from "@/features/deliveries";
import DashboardOverview from "./DashboardOverview";

const deliveryIds = [2, 7, 5];

vi.mock("@/features/deliveries", () => ({
  useDeliveries: () => ({
    data: deliveryIds.map((id) => ({ id }) as Delivery),
    isPending: false,
    isRefetching: false,
    refetch: vi.fn(),
  }),
}));

vi.mock("@/shared/realtime/useRealtimeConnection", () => ({
  default: () => true,
}));

vi.mock("../../application/dashboardQueries", () => ({
  useDashboardRealtimeSync: vi.fn(),
  useDashboardSummary: () => ({
    metrics: null,
    performance: null,
    ranking: null,
    loading: false,
    error: false,
  }),
}));

vi.mock("./DashboardHeader", () => ({ default: () => null }));
vi.mock("./DashboardStatGrid", () => ({ default: () => null }));
vi.mock("./DeliveryPerformanceCard", () => ({ default: () => null }));
vi.mock("./TopDeliverymenCard", () => ({ default: () => null }));
vi.mock("./LiveDeliveriesCard", () => ({
  default: ({ deliveries }: { deliveries: Delivery[] }) => (
    <p data-testid="live-order">{deliveries.map((d) => d.id).join(",")}</p>
  ),
}));

describe("DashboardOverview", () => {
  it("mostra as últimas entregas do pedido mais recente para o mais antigo", () => {
    render(
      <MemoryRouter>
        <DashboardOverview />
      </MemoryRouter>,
    );
    expect(screen.getByTestId("live-order").textContent).toBe("7,5,2");
  });
});
