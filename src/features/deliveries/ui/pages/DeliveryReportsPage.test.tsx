import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Delivery } from "../../domain/delivery";
import DeliveryReportsPage from "./DeliveryReportsPage";

const delivery = (overrides: Partial<Delivery>): Delivery => ({
  id: 1,
  quantity: "1",
  amount: 20,
  createdAt: "2026-12-10T15:00:00.000Z",
  receivedAt: null,
  finishedAt: null,
  status: "actived",
  deliverymanId: 7,
  deliveryman: { id: 7, name: "Ana", lastName: "Souza", phone: "91999990000" },
  unitStoreName: null,
  client: { name: "Maria Lima", phone: "" },
  address: {
    street: "Rua A",
    numberHouse: "10",
    neighborhood: "Centro",
    city: "Belém",
    reference: "",
  },
  ...overrides,
});

const refetch = vi.fn();
const queryState = {
  data: [] as Delivery[],
  isFetching: false,
  isError: false,
  refetch,
};

vi.mock("../../application/deliveryQueries", () => ({
  useDeliveries: () => queryState,
}));

vi.mock("../../application/useDeliveryRealtimeSync", () => ({
  useDeliveryRealtimeSync: vi.fn(),
}));

const tile = (label: string) =>
  within(screen.getByRole("group", { name: label }));

describe("DeliveryReportsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryState.data = [
      delivery({ id: 1, status: "finished", amount: 30 }),
      delivery({ id: 2, status: "finished", amount: 10 }),
      delivery({ id: 3, status: "delivered" }),
      delivery({ id: 4, status: "actived" }),
    ];
    queryState.isFetching = false;
    queryState.isError = false;
  });

  it("mostra as métricas, o desempenho e a distribuição por status", () => {
    render(<DeliveryReportsPage />);

    expect(tile("Total de pedidos").getByText("4")).toBeTruthy();
    expect(tile("Finalizados").getByText("2")).toBeTruthy();
    expect(tile("Receita total").getByText(/R\$\s40,00/)).toBeTruthy();
    expect(tile("Ticket médio").getByText(/R\$\s20,00/)).toBeTruthy();
    expect(screen.getByText("Ana Souza")).toBeTruthy();
    expect(screen.getByText("50%")).toBeTruthy();
    expect(
      screen
        .getByRole("meter", { name: "Entregue" })
        .getAttribute("aria-valuenow"),
    ).toBe("50");
    expect(
      screen
        .getByRole("meter", { name: "Aguardando aceite" })
        .getAttribute("aria-valuenow"),
    ).toBe("25");
    expect(screen.getByText("2 pedido(s) · 50%")).toBeTruthy();
  });

  it("recarrega os dados ao clicar em Atualizar dados", () => {
    render(<DeliveryReportsPage />);

    fireEvent.click(screen.getByRole("button", { name: "Atualizar dados" }));

    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("mostra estado vazio quando não há pedidos", () => {
    queryState.data = [];
    render(<DeliveryReportsPage />);

    expect(screen.getByText("Nenhum pedido para analisar.")).toBeTruthy();
    expect(screen.getAllByText("Nenhum pedido no período.")).toHaveLength(2);
  });

  it("mostra o erro de carregamento", () => {
    queryState.isError = true;
    render(<DeliveryReportsPage />);

    expect(
      screen.getByText("Erro ao carregar relatório de entregas."),
    ).toBeTruthy();
  });
});
