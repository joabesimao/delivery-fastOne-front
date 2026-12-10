import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import UsersPage from "./UsersPage";

const { createMock, updateMock, setActiveMock, deleteMock } = vi.hoisted(
  () => ({
    createMock: vi.fn(),
    updateMock: vi.fn(),
    setActiveMock: vi.fn(),
    deleteMock: vi.fn(),
  }),
);

vi.mock("../../application/userQueries", () => ({
  useUsers: () => ({
    data: [
      {
        id: 2,
        name: "Paulo",
        email: "paulo@fastone.com",
        role: "admin",
        active: true,
      },
    ],
    isPending: false,
    isError: false,
  }),
  useCreateUser: () => ({ mutateAsync: createMock, isPending: false }),
  useUpdateUser: () => ({ mutateAsync: updateMock, isPending: false }),
  useSetUserActive: () => ({ mutateAsync: setActiveMock, isPending: false }),
  useDeleteUser: () => ({ mutateAsync: deleteMock, isPending: false }),
}));

vi.mock("@/shared/ui/feedback/useToast", () => {
  const toast = { success: vi.fn(), error: vi.fn() };
  return { useToast: () => toast };
});

describe("UsersPage", () => {
  beforeEach(() => {
    createMock.mockReset();
    updateMock.mockReset();
    setActiveMock.mockReset();
    deleteMock.mockReset();
  });

  it("lista os usuários com papel e status", () => {
    render(<UsersPage />);
    expect(screen.getByText("Listagem de usuários")).toBeTruthy();
    expect(screen.getByText("paulo@fastone.com")).toBeTruthy();
    expect(screen.getByText("Administrador")).toBeTruthy();
    expect(screen.getByText("Ativo")).toBeTruthy();
  });

  it("abre o cadastro pelo botão do painel", () => {
    render(<UsersPage />);
    fireEvent.click(screen.getByRole("button", { name: "Cadastrar usuário" }));
    expect(
      screen.getByRole("dialog", { name: "Cadastro de usuário" }),
    ).toBeTruthy();
  });

  it("edita e fecha o modal após salvar", async () => {
    updateMock.mockResolvedValue(undefined);
    render(<UsersPage />);
    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(updateMock).toHaveBeenCalledWith({
        id: 2,
        input: { name: "Paulo", email: "paulo@fastone.com", role: "admin" },
      }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("desativa o usuário pelo botão da linha", async () => {
    setActiveMock.mockResolvedValue(undefined);
    render(<UsersPage />);
    fireEvent.click(screen.getByRole("button", { name: "Desativar" }));
    await waitFor(() =>
      expect(setActiveMock).toHaveBeenCalledWith({ id: 2, active: false }),
    );
  });

  const fillCreate = () => {
    fireEvent.click(screen.getByRole("button", { name: "Cadastrar usuário" }));
    const type = (placeholder: string, value: string) =>
      fireEvent.change(screen.getByPlaceholderText(placeholder), {
        target: { value },
      });
    type("Nome do usuário", "Ana");
    type("email@exemplo.com", "ana@fastone.com");
    type("Mínimo de 6 caracteres", "segredo1");
    type("Repita a senha", "segredo1");
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
  };

  it("cadastra e fecha o modal", async () => {
    createMock.mockResolvedValue({ id: 9 });
    render(<UsersPage />);
    fillCreate();
    await waitFor(() =>
      expect(createMock).toHaveBeenCalledWith({
        name: "Ana",
        email: "ana@fastone.com",
        role: "user",
        password: "segredo1",
        passwordConfirmation: "segredo1",
      }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("mantém o cadastro aberto quando falha", async () => {
    createMock.mockImplementation(async () => {
      throw new Error("falhou");
    });
    render(<UsersPage />);
    fillCreate();
    await waitFor(() => expect(createMock).toHaveBeenCalled());
    expect(
      screen.getByRole("dialog", { name: "Cadastro de usuário" }),
    ).toBeTruthy();
  });

  it("exclui após confirmar", async () => {
    deleteMock.mockResolvedValue(undefined);
    render(<UsersPage />);
    fireEvent.click(screen.getByRole("button", { name: "Deletar" }));
    const confirm = screen.getByRole("dialog", { name: "Excluir usuário" });
    fireEvent.click(within(confirm).getByRole("button", { name: "Excluir" }));
    await waitFor(() => expect(deleteMock).toHaveBeenCalledWith(2));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
