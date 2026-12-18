import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Delivery } from "@/features/deliveries";
import LiveDeliveriesCard from "./LiveDeliveriesCard";

const delivery = (overrides: Partial<Delivery>): Delivery => ({
  id: 1,
  quantity: "1",
  amount: 25,
  createdAt: "2026-12-10T15:00:00.000Z",
  receivedAt: null,
  finishedAt: null,
  status: "actived",
  deliverymanId: 7,
  deliveryman: { id: 7, name: "Ana", lastName: "Souza", phone: "" },
  unitStoreName: null,
  client: { name: "Maria Lima", phone: "91988887777" },
  address: {
    street: "Rua A",
    numberHouse: "10",
    neighborhood: "Centro",
    city: "Belém",
    reference: "",
  },
  ...overrides,
});

const renderCard = (
  props: Partial<Parameters<typeof LiveDeliveriesCard>[0]> = {},
) => {
  const handlers = {
    onStatusChange: vi.fn(),
    onPageChange: vi.fn(),
    onRefresh: vi.fn(),
    onChat: vi.fn(),
    onViewDetails: vi.fn(),
  };
  render(
    <LiveDeliveriesCard
      deliveries={[
        delivery({ id: 1 }),
        delivery({ id: 2, status: "finished", deliveryman: null }),
      ]}
      total={7}
      page={1}
      loading={false}
      status="all"
      {...handlers}
      {...props}
    />,
  );
  return handlers;
};

describe("LiveDeliveriesCard", () => {
  it("lista os pedidos com status, entregador e paginação", () => {
    renderCard({ page: 2 });

    const rows = screen.getAllByRole("row").slice(1);
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText("Aguardando aceite")).toBeTruthy();
    expect(within(rows[0]).getByText("Ana Souza")).toBeTruthy();
    expect(within(rows[1]).getByText("Entregue")).toBeTruthy();
    expect(within(rows[1]).getByText("Não atribuído")).toBeTruthy();
    expect(screen.getByText("Mostrando 6 a 7 de 7 pedidos")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Página 2" })).toBeTruthy();
  });

  it("aciona as ações da linha e a troca de página", () => {
    const handlers = renderCard();
    const [firstRow] = screen.getAllByRole("row").slice(1);

    fireEvent.click(within(firstRow).getByLabelText("Visualizar"));
    fireEvent.click(within(firstRow).getByLabelText("Conversar"));
    fireEvent.click(screen.getByRole("button", { name: "Ir para a página 2" }));

    expect(handlers.onViewDetails).toHaveBeenCalledTimes(1);
    expect(handlers.onChat).toHaveBeenCalledTimes(1);
    expect(handlers.onPageChange).toHaveBeenCalledWith(2);
  });

  it("filtra pelo status escolhido com os rótulos do domínio", () => {
    const handlers = renderCard();

    fireEvent.mouseDown(
      screen.getByRole("combobox", { name: "Filtrar por status" }),
    );
    const options = screen.getAllByRole("option").map((o) => o.textContent);
    fireEvent.click(screen.getByRole("option", { name: "Em Trânsito" }));

    expect(options).toEqual([
      "Todos os status",
      "Aguardando aceite",
      "Em Trânsito",
      "Entregue",
      "Cancelado",
    ]);
    expect(handlers.onStatusChange).toHaveBeenCalledWith("delivered");
  });

  it("mostra a mensagem de vazio quando não há pedidos", () => {
    renderCard({ deliveries: [], total: 0 });

    expect(
      screen.getByText("Nenhum pedido encontrado para o filtro selecionado."),
    ).toBeTruthy();
  });
});
