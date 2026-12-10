import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { User } from "../../domain/user";
import UserFormDialog from "./UserFormDialog";

const user: User = {
  id: 5,
  name: "Maria",
  email: "maria@fastone.com",
  role: "gerente_estoque",
  active: true,
};

const renderDialog = (current: User | null) => {
  const onSubmit = vi.fn().mockResolvedValue(true);
  render(
    <UserFormDialog
      open
      busy={false}
      user={current}
      onSubmit={onSubmit}
      onClose={vi.fn()}
    />,
  );
  return onSubmit;
};

const type = (field: HTMLElement, value: string) =>
  fireEvent.change(field, { target: { value } });

describe("UserFormDialog", () => {
  it("cadastra exigindo senha e com botão Confirmar", async () => {
    const onSubmit = renderDialog(null);
    expect(
      screen.getByRole("dialog", { name: "Cadastro de usuário" }),
    ).toBeTruthy();
    expect(screen.queryByLabelText("Redefinir senha")).toBeNull();
    type(screen.getByPlaceholderText("Nome do usuário"), " Ana ");
    type(screen.getByPlaceholderText("email@exemplo.com"), "ana@fastone.com");
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(await screen.findByText("Informe a senha.")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();

    type(screen.getByPlaceholderText("Mínimo de 6 caracteres"), "segredo1");
    type(screen.getByPlaceholderText("Repita a senha"), "segredo1");
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: "Ana",
        email: "ana@fastone.com",
        role: "user",
        password: "segredo1",
        passwordConfirmation: "segredo1",
      }),
    );
  });

  it("edita sem senha por padrão e com botão Salvar", async () => {
    const onSubmit = renderDialog(user);
    expect(screen.getByRole("dialog", { name: "Editar usuário" })).toBeTruthy();
    expect(screen.queryByPlaceholderText("Mínimo de 6 caracteres")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: "Maria",
        email: "maria@fastone.com",
        role: "gerente_estoque",
      }),
    );
  });

  it("mostra os campos de senha ao marcar Redefinir senha", () => {
    renderDialog(user);
    fireEvent.click(screen.getByLabelText("Redefinir senha"));
    expect(screen.getByPlaceholderText("Mínimo de 6 caracteres")).toBeTruthy();
    expect(screen.getByPlaceholderText("Repita a senha")).toBeTruthy();
  });
});
