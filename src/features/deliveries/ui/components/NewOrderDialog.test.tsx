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
import { OPEN_CREATE_STATE } from "@/shared/lib/hooks/useOpenCreateOnArrival";
import type { PreloadedDeliveryClient } from "../../domain/deliveryOrder";
import NewOrderDialog from "./NewOrderDialog";

const { createOrderMock, hookOptions } = vi.hoisted(() => ({
  createOrderMock: vi.fn(),
  hookOptions: { onPrintError: () => {} },
}));

vi.mock("../../application/useCreateDeliveryOrder", () => ({
  useCreateDeliveryOrder: (options: { onPrintError: () => void }) => {
    hookOptions.onPrintError = options.onPrintError;
    return createOrderMock;
  },
}));

vi.mock("@/features/clients", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/clients")>()),
  useClientRegisters: () => ({
    data: [
      {
        id: 9,
        name: "Dora",
        phone: "13955554444",
        address: {
          street: "Rua D",
          numberHouse: "5",
          neighborhood: "Centro",
          city: "Santos",
          reference: "Casa azul",
        },
      },
    ],
    isPending: false,
  }),
}));

vi.mock("@/features/deliverymen", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/deliverymen")>()),
  useDeliverymen: () => ({
    data: [{ id: 1, name: "João", lastName: "Silva" }],
  }),
}));

const { toast } = vi.hoisted(() => ({
  toast: { success: vi.fn(), error: vi.fn(), show: vi.fn() },
}));

vi.mock("@/shared/ui/feedback/useToast", () => ({ useToast: () => toast }));

const onCloseMock = vi.fn();

const renderDialog = (
  preloadedClient: PreloadedDeliveryClient | null = null,
) => {
  const router = createMemoryRouter(
    [
      {
        path: ROUTES.deliveries,
        element: (
          <NewOrderDialog
            open
            preloadedClient={preloadedClient}
            onClose={onCloseMock}
          />
        ),
      },
      { path: ROUTES.clients, element: <p>Cadastro de cliente</p> },
    ],
    { initialEntries: [ROUTES.deliveries] },
  );
  render(<RouterProvider router={router} />);
  return router;
};

const dialog = () => screen.getByRole("dialog", { name: "Novo pedido" });

const fillOrder = () => {
  const searchInput = within(dialog()).getByPlaceholderText(
    "Digite o nome do cliente...",
  );
  fireEvent.change(searchInput, { target: { value: "do" } });
  fireEvent.click(screen.getByRole("option", { name: "Dora" }));
  fireEvent.change(within(dialog()).getByPlaceholderText("Ex: 5"), {
    target: { value: "4" },
  });
  fireEvent.change(within(dialog()).getByPlaceholderText("0,00"), {
    target: { value: "1990" },
  });
};

const submit = () =>
  fireEvent.click(
    within(dialog()).getByRole("button", { name: "Criar e despachar" }),
  );

describe("NewOrderDialog", () => {
  beforeEach(() => {
    createOrderMock.mockReset();
    onCloseMock.mockReset();
    toast.show.mockReset();
  });

  it("mostra as seções e valida os campos obrigatórios", async () => {
    renderDialog();
    expect(within(dialog()).getByText("Cliente")).toBeTruthy();
    expect(within(dialog()).getByText("Detalhes do pedido")).toBeTruthy();
    expect(within(dialog()).getByText("Folha de entrega")).toBeTruthy();
    submit();
    expect(await screen.findByText("Selecione um cliente.")).toBeTruthy();
    expect(screen.getByText("Informe a quantidade.")).toBeTruthy();
    expect(screen.getByText("Informe o valor.")).toBeTruthy();
    expect(createOrderMock).not.toHaveBeenCalled();
  });

  it("cria o pedido e fecha a janela", async () => {
    createOrderMock.mockResolvedValue(undefined);
    renderDialog();
    fillOrder();
    submit();
    await waitFor(() =>
      expect(createOrderMock).toHaveBeenCalledWith(
        expect.objectContaining({ quantity: "4", amount: "19,90" }),
        expect.objectContaining({ registerId: 9, name: "Dora" }),
      ),
    );
    await waitFor(() => expect(onCloseMock).toHaveBeenCalledTimes(1));
  });

  it("mantém aberta e com os dados quando a criação falha", async () => {
    createOrderMock.mockImplementation(async () => {
      throw new Error("falhou");
    });
    renderDialog();
    fillOrder();
    submit();
    await waitFor(() => expect(createOrderMock).toHaveBeenCalled());
    await waitFor(() =>
      expect(
        within(dialog()).getByRole("button", { name: "Criar e despachar" }),
      ).toHaveProperty("disabled", false),
    );
    expect(onCloseMock).not.toHaveBeenCalled();
    expect(
      (within(dialog()).getByPlaceholderText("Ex: 5") as HTMLInputElement)
        .value,
    ).toBe("4");
  });

  it("fecha e avisa quando a impressão da folha falha", async () => {
    createOrderMock.mockImplementation(async () => {
      hookOptions.onPrintError();
    });
    renderDialog();
    fillOrder();
    submit();
    await waitFor(() => expect(onCloseMock).toHaveBeenCalledTimes(1));
    expect(toast.show).toHaveBeenCalledWith(
      "Pedido criado, mas não foi possível gerar a folha de entrega.",
      "warning",
    );
  });

  it("usa o cliente vindo do cadastro sem mostrar a busca", () => {
    renderDialog({
      id: 55,
      clientData: {
        name: "Maria",
        phone: "13991234567",
        address: {
          street: "Rua M",
          numberHouse: "12",
          neighborhood: "Gonzaga",
          city: "Santos",
          reference: "",
        },
      },
    });
    expect(
      within(dialog()).queryByPlaceholderText("Digite o nome do cliente..."),
    ).toBeNull();
    expect(within(dialog()).getByText("Maria")).toBeTruthy();
  });

  it("leva para o cadastro de cliente", () => {
    const router = renderDialog();
    fireEvent.click(
      within(dialog()).getByRole("button", { name: "Cadastrar novo cliente" }),
    );
    expect(router.state.location.pathname).toBe(ROUTES.clients);
    expect(router.state.location.state).toEqual(OPEN_CREATE_STATE);
  });
});
