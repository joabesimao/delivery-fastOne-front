import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ROUTES } from "@/shared/config/routes";
import { OPEN_CREATE_STATE } from "@/shared/lib/hooks/useOpenCreateOnArrival";
import DeliverymenPage from "./DeliverymenPage";

const { createMock, updateMock, hasRoleMock, useUsersMock } = vi.hoisted(
  () => ({
    createMock: vi.fn(),
    updateMock: vi.fn(),
    hasRoleMock: vi.fn(),
    useUsersMock: vi.fn(),
  }),
);

vi.mock("@/features/users", () => ({ useUsers: useUsersMock }));

vi.mock("../../application/deliverymanQueries", () => ({
  useDeliverymen: () => ({
    data: [
      {
        id: 3,
        name: "Carlos",
        lastName: "Melo",
        phone: "85911112222",
        cpf: "52998224725",
        numberQualification: "11122233344",
        accountId: 21,
      },
    ],
    isPending: false,
    isError: false,
  }),
  useCreateDeliveryman: () => ({ mutateAsync: createMock, isPending: false }),
  useUpdateDeliveryman: () => ({ mutateAsync: updateMock, isPending: false }),
  useDeleteDeliveryman: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock("@/shared/session/session", () => ({
  session: { hasRole: hasRoleMock },
}));

vi.mock("@/shared/ui/feedback/useToast", () => {
  const toast = { success: vi.fn(), error: vi.fn() };
  return { useToast: () => toast };
});

const renderPage = (state: unknown = null) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: ROUTES.deliverymen, state }]}>
      <Routes>
        <Route path={ROUTES.deliverymen} element={<DeliverymenPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe("DeliverymenPage", () => {
  beforeEach(() => {
    createMock.mockReset();
    updateMock.mockReset();
    hasRoleMock.mockReset();
    hasRoleMock.mockReturnValue(true);
    useUsersMock.mockReset();
    useUsersMock.mockReturnValue({
      data: [
        { id: 21, name: "Carlos", email: "carlos@fastone.com", active: true },
      ],
      isPending: false,
    });
  });

  it("busca só contas de entregador e só para administrador", () => {
    hasRoleMock.mockReturnValue(false);
    renderPage();
    expect(useUsersMock).toHaveBeenCalledWith(
      { role: "entregador" },
      { enabled: false },
    );
  });

  it("filtra a listagem por CPF aplicando a máscara", () => {
    renderPage();
    const field = screen.getByLabelText<HTMLInputElement>("Buscar por CPF");

    fireEvent.change(field, { target: { value: "52998224725" } });
    expect(field.value).toBe("529.982.247-25");
    expect(screen.getByText("Carlos Melo")).toBeTruthy();

    fireEvent.change(field, { target: { value: "111" } });
    expect(screen.queryByText("Carlos Melo")).toBeNull();
    expect(
      screen.getByText(
        "Nenhum entregador encontrado para os filtros aplicados.",
      ),
    ).toBeTruthy();
  });

  it("abre o cadastro ao chegar pelo redirecionamento", () => {
    renderPage(OPEN_CREATE_STATE);
    expect(
      screen.getByRole("dialog", { name: "Cadastro de entregador" }),
    ).toBeTruthy();
  });

  it("não oferece cadastro para quem não é administrador", () => {
    hasRoleMock.mockReturnValue(false);
    renderPage(OPEN_CREATE_STATE);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Cadastrar entregador" }),
    ).toBeNull();
  });

  it("bloqueia CPF já cadastrado e fecha o modal após cadastrar", async () => {
    createMock.mockResolvedValue({ id: 9 });
    renderPage();
    fireEvent.click(
      screen.getByRole("button", { name: "Cadastrar entregador" }),
    );
    const type = (placeholder: string, value: string) =>
      fireEvent.change(screen.getByPlaceholderText(placeholder), {
        target: { value },
      });
    type("Nome do entregador", "Ana");
    type("Sobrenome do entregador", "Souza");
    type("(00) 00000-0000", "85988887777");
    type("000.000.000-00", "52998224725");
    type("Número da CNH", "98765432100");
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() =>
      expect(
        screen
          .getByPlaceholderText("000.000.000-00")
          .getAttribute("aria-invalid"),
      ).toBe("true"),
    );
    expect(createMock).not.toHaveBeenCalled();

    type("000.000.000-00", "11144477735");
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() => expect(createMock).toHaveBeenCalled());
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("aceita o próprio CPF ao editar e fecha o modal após salvar", async () => {
    updateMock.mockResolvedValue(undefined);
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /editar/i }));
    expect(
      screen.getByRole("dialog", { name: "Editar entregador" }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(updateMock).toHaveBeenCalledWith({
        id: 3,
        input: {
          name: "Carlos",
          lastName: "Melo",
          phone: "85911112222",
          cpf: "52998224725",
          numberQualification: "11122233344",
          accountId: 21,
        },
      }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
