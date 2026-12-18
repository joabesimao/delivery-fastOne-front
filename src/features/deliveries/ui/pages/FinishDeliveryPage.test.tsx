import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ROUTES } from "@/shared/config/routes";
import type { Delivery } from "../../domain/delivery";
import FinishDeliveryPage from "./FinishDeliveryPage";

const { finishMock } = vi.hoisted(() => ({ finishMock: vi.fn() }));

const delivery = (overrides: Partial<Delivery>): Delivery => ({
  id: 1,
  quantity: "2",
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

const deliveries = [
  delivery({ id: 1 }),
  delivery({
    id: 2,
    status: "finished",
    client: { name: "João Reis", phone: "" },
  }),
  delivery({
    id: 3,
    status: "canceled",
    client: { name: "Rita Melo", phone: "" },
  }),
];

vi.mock("../../application/deliveryQueries", () => ({
  useDeliveries: () => ({ data: deliveries, isPending: false, isError: false }),
  useFinishDelivery: () => ({ mutateAsync: finishMock, isPending: false }),
}));

vi.mock("../../application/useDeliveryRealtimeSync", () => ({
  useDeliveryRealtimeSync: vi.fn(),
}));

vi.mock("@/features/deliverymen", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/deliverymen")>()),
  useDeliverymen: () => ({
    data: [{ id: 7, name: "Ana", lastName: "Souza" }],
  }),
}));

vi.mock("@/shared/ui/feedback/useToast", () => {
  const toast = { success: vi.fn(), error: vi.fn() };
  return { useToast: () => toast };
});

const renderPage = (state?: { orderId: number }) => {
  const router = createMemoryRouter(
    [{ path: ROUTES.finishDelivery, element: <FinishDeliveryPage /> }],
    { initialEntries: [{ pathname: ROUTES.finishDelivery, state }] },
  );
  render(<RouterProvider router={router} />);
};

const chooseOption = (filterLabel: string, option: string) => {
  const filter = screen.getByText(filterLabel).parentElement as HTMLElement;
  fireEvent.mouseDown(within(filter).getByRole("combobox"));
  fireEvent.click(screen.getByRole("option", { name: option }));
};

describe("FinishDeliveryPage", () => {
  beforeEach(() => {
    finishMock.mockReset();
  });

  it("lista os pedidos com a ação de finalizar só nos ativos", () => {
    renderPage();
    expect(screen.getByText("Pedidos para finalizar")).toBeTruthy();
    expect(screen.getByText("Maria Lima")).toBeTruthy();
    expect(screen.getByText("João Reis")).toBeTruthy();
    expect(
      screen.getAllByRole("button", { name: "Finalizar entrega" }),
    ).toHaveLength(1);
  });

  it("não lista pedidos cancelados nem oferece o status cancelado", () => {
    renderPage();
    expect(screen.queryByText("Rita Melo")).toBeNull();
    const filter = screen.getByText("Status do pedido")
      .parentElement as HTMLElement;
    fireEvent.mouseDown(within(filter).getByRole("combobox"));
    expect(screen.queryByRole("option", { name: "Cancelado" })).toBeNull();
  });

  it("filtra pelo status com os rótulos da lista de pedidos", () => {
    renderPage();
    chooseOption("Status do pedido", "Entregue");
    expect(screen.queryByText("Maria Lima")).toBeNull();
    expect(screen.getByText("João Reis")).toBeTruthy();
  });

  it("abre o modal pela linha com os dados do pedido", () => {
    renderPage();
    fireEvent.click(screen.getByText("Maria Lima"));
    const dialog = screen.getByRole("dialog", {
      name: "Finalizar entrega #1",
    });
    expect(within(dialog).getByText("Rua A, 10")).toBeTruthy();
    expect(within(dialog).getByText("Aguardando aceite")).toBeTruthy();
  });

  it("não abre o modal para pedido já entregue", () => {
    renderPage();
    fireEvent.click(screen.getByText("João Reis"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("abre o modal já no pedido vindo da lista de pedidos", () => {
    renderPage({ orderId: 1 });
    expect(
      screen.getByRole("dialog", { name: "Finalizar entrega #1" }),
    ).toBeTruthy();
  });

  it("finaliza e fecha o modal quando o envio dá certo", async () => {
    finishMock.mockResolvedValue(undefined);
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Finalizar entrega" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Finalizar entrega" }),
    );
    await waitFor(() =>
      expect(finishMock).toHaveBeenCalledWith({
        id: 1,
        input: {
          quantity: "2",
          amount: 25,
          deliverymanId: 7,
          status: "finished",
        },
      }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("mantém o modal aberto quando o envio falha", async () => {
    finishMock.mockImplementation(async () => {
      throw new Error("falhou");
    });
    renderPage({ orderId: 1 });
    const dialog = screen.getByRole("dialog");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Finalizar entrega" }),
    );
    await waitFor(() => expect(finishMock).toHaveBeenCalled());
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});
