import { fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ROUTES } from "@/shared/config/routes";
import type { Delivery } from "../../domain/delivery";
import DeliveriesPage from "./DeliveriesPage";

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

const deliveries = [
  delivery({ id: 1 }),
  delivery({
    id: 2,
    status: "finished",
    client: { name: "João Reis", phone: "" },
    address: {
      street: "Rua B",
      numberHouse: "20",
      neighborhood: "Marco",
      city: "Ananindeua",
      reference: "",
    },
  }),
];

vi.mock("../../application/deliveryQueries", () => ({
  useDeliveries: () => ({ data: deliveries, isPending: false, isError: false }),
}));

vi.mock("../../application/useDeliveryRealtimeSync", () => ({
  useDeliveryRealtimeSync: vi.fn(),
}));

vi.mock("../components/NewOrderDialog", () => ({
  default: ({ open }: { open: boolean }) =>
    open ? <div role="dialog" aria-label="Novo pedido" /> : null,
}));

const renderPage = () => {
  const router = createMemoryRouter(
    [
      { path: ROUTES.deliveries, element: <DeliveriesPage /> },
      { path: ROUTES.finishDelivery, element: <p>Tela de finalizar</p> },
    ],
    { initialEntries: [ROUTES.deliveries] },
  );
  render(<RouterProvider router={router} />);
  return router;
};

const rows = () => screen.getAllByRole("row").slice(1);

const chooseOption = (filterLabel: string, option: string) => {
  const filter = screen.getByText(filterLabel).parentElement as HTMLElement;
  fireEvent.mouseDown(within(filter).getByRole("combobox"));
  fireEvent.click(screen.getByRole("option", { name: option }));
};

describe("DeliveriesPage", () => {
  it("lista os pedidos no painel com as contagens por situação", () => {
    renderPage();
    expect(screen.getByText("Pedidos de entrega")).toBeTruthy();
    expect(screen.getByText("Maria Lima")).toBeTruthy();
    expect(screen.getByText("João Reis")).toBeTruthy();
    expect(screen.getByText("Todos (2)")).toBeTruthy();
  });

  it("filtra pela situação", () => {
    renderPage();
    chooseOption("Situação", "Finalizados (1)");
    expect(rows()).toHaveLength(1);
    expect(screen.getByText("João Reis")).toBeTruthy();
  });

  it("volta o bairro para todos quando a cidade não o contém", () => {
    renderPage();
    chooseOption("Bairro", "Centro");
    expect(rows()).toHaveLength(1);
    chooseOption("Cidade", "Ananindeua");
    expect(screen.getByText("João Reis")).toBeTruthy();
    expect(rows()).toHaveLength(1);
  });

  it("abre os detalhes ao clicar na linha", () => {
    renderPage();
    fireEvent.click(screen.getByText("Maria Lima"));
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("finaliza sem abrir os detalhes e só mostra a ação para pedidos ativos", () => {
    const router = renderPage();
    const finishButtons = screen.getAllByRole("button", {
      name: "Finalizar entrega",
    });
    expect(finishButtons).toHaveLength(1);
    fireEvent.click(finishButtons[0]);
    expect(router.state.location.pathname).toBe(ROUTES.finishDelivery);
    expect(router.state.location.state).toEqual({ orderId: 1 });
  });

  it("abre o novo pedido pelo botão do painel", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Novo pedido" }));
    expect(screen.getByRole("dialog", { name: "Novo pedido" })).toBeTruthy();
  });
});
