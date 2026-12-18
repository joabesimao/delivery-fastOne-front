import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { AxiosError, type AxiosResponse } from "axios";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ROUTES } from "@/shared/config/routes";
import { session } from "@/shared/session/session";
import type { Delivery } from "../../domain/delivery";
import DeliveriesPage from "./DeliveriesPage";

const { cancelMock, toast } = vi.hoisted(() => ({
  cancelMock: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn(), show: vi.fn() },
}));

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
  delivery({
    id: 3,
    status: "delivered",
    client: { name: "Paulo Dias", phone: "" },
    address: { ...delivery({}).address, neighborhood: "Umarizal" },
  }),
  delivery({
    id: 4,
    status: "canceled",
    client: { name: "Rita Melo", phone: "" },
    address: { ...delivery({}).address, neighborhood: "Umarizal" },
  }),
];

vi.mock("../../application/deliveryQueries", () => ({
  useDeliveries: () => ({ data: deliveries, isPending: false, isError: false }),
  useCancelDelivery: () => ({ mutateAsync: cancelMock, isPending: false }),
}));

vi.mock("@/shared/ui/feedback/useToast", () => ({ useToast: () => toast }));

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

const renderPageWithUnmount = () => {
  const router = createMemoryRouter(
    [{ path: ROUTES.deliveries, element: <DeliveriesPage /> }],
    { initialEntries: [ROUTES.deliveries] },
  );
  return render(<RouterProvider router={router} />);
};

const rows = () => screen.getAllByRole("row").slice(1);

const chooseOption = (filterLabel: string, option: string) => {
  const filter = screen.getByText(filterLabel).parentElement as HTMLElement;
  fireEvent.mouseDown(within(filter).getByRole("combobox"));
  fireEvent.click(screen.getByRole("option", { name: option }));
};

const signIn = (role: string) =>
  session.start({
    accessToken: "a",
    refreshToken: "r",
    user: { email: "e@e.com", name: "N", role },
  });

describe("DeliveriesPage", () => {
  beforeEach(() => {
    cancelMock.mockReset();
    toast.success.mockReset();
    toast.error.mockReset();
    signIn("admin");
  });

  afterEach(() => session.clear());

  it("lista os pedidos no painel com as contagens por situação", () => {
    renderPage();
    expect(screen.getByText("Pedidos de entrega")).toBeTruthy();
    expect(screen.getByText("Maria Lima")).toBeTruthy();
    expect(screen.getByText("João Reis")).toBeTruthy();
    expect(screen.getByText("Todos (4)")).toBeTruthy();
  });

  it("filtra pela situação", () => {
    renderPage();
    chooseOption("Situação", "Finalizados (1)");
    expect(rows()).toHaveLength(1);
    expect(screen.getByText("João Reis")).toBeTruthy();
  });

  it("filtra os cancelados e não os conta como finalizados", () => {
    renderPage();
    const filter = screen.getByText("Situação").parentElement as HTMLElement;
    fireEvent.mouseDown(within(filter).getByRole("combobox"));
    expect(
      screen.getByRole("option", { name: "Em andamento (2)" }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("option", { name: "Cancelados (1)" }));
    expect(rows()).toHaveLength(1);
    expect(screen.getByText("Rita Melo")).toBeTruthy();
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
    expect(finishButtons).toHaveLength(2);
    fireEvent.click(finishButtons[1]);
    expect(router.state.location.pathname).toBe(ROUTES.finishDelivery);
    expect(router.state.location.state).toEqual({ orderId: 1 });
  });

  it("abre o novo pedido pelo botão do painel", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Novo pedido" }));
    expect(screen.getByRole("dialog", { name: "Novo pedido" })).toBeTruthy();
  });

  it("mostra cancelar só para pedidos em aberto", () => {
    renderPage();
    expect(
      screen.getAllByRole("button", { name: "Cancelar pedido" }),
    ).toHaveLength(2);
  });

  it("permite cancelar ao perfil user e esconde do entregador", () => {
    signIn("user");
    const { unmount } = renderPageWithUnmount();
    expect(
      screen.getAllByRole("button", { name: "Cancelar pedido" }),
    ).toHaveLength(2);
    unmount();
    signIn("entregador");
    renderPage();
    expect(
      screen.queryByRole("button", { name: "Cancelar pedido" }),
    ).toBeNull();
  });

  it("confirma e cancela o pedido pela API", async () => {
    cancelMock.mockResolvedValue(undefined);
    renderPage();
    fireEvent.click(
      screen.getAllByRole("button", { name: "Cancelar pedido" })[1],
    );
    expect(
      screen.getByText(
        "Tem certeza que deseja cancelar o pedido #1? Esta ação não pode ser desfeita.",
      ),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: "Sim, cancelar pedido" }),
    );
    await waitFor(() => expect(cancelMock).toHaveBeenCalledWith(1));
    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        "Pedido cancelado com sucesso.",
      ),
    );
  });

  it("mostra a mensagem da API quando o cancelamento falha", async () => {
    cancelMock.mockRejectedValue(
      new AxiosError("falhou", "ERR_BAD_REQUEST", undefined, undefined, {
        status: 409,
        data: { message: "Pedido finalizado não pode ser cancelado." },
      } as AxiosResponse),
    );
    renderPage();
    fireEvent.click(
      screen.getAllByRole("button", { name: "Cancelar pedido" })[1],
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Sim, cancelar pedido" }),
    );
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        "Pedido finalizado não pode ser cancelado.",
      ),
    );
  });
});
