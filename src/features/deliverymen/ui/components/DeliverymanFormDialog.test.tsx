import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Deliveryman } from "../../domain/deliveryman";
import DeliverymanFormDialog from "./DeliverymanFormDialog";

const deliveryman: Deliveryman = {
  id: 7,
  name: "João",
  lastName: "Lima",
  phone: "85999998888",
  cpf: null,
  numberQualification: "12345678901",
  accountId: null,
};

const accountOptions = [
  { value: "", label: "Sem conta vinculada" },
  { value: "21", label: "João Lima (joao@fastone.com)" },
];

const noDocuments = {
  cpfs: new Set<string>(),
  qualifications: new Set<string>(),
};

const renderDialog = (
  current: Deliveryman | null,
  accountsStatus?: "loading" | "error" | "ready",
) => {
  const onSubmit = vi.fn().mockResolvedValue(true);
  render(
    <DeliverymanFormDialog
      open
      busy={false}
      deliveryman={current}
      registeredDocuments={noDocuments}
      accountOptions={accountOptions}
      accountsStatus={accountsStatus}
      onSubmit={onSubmit}
      onClose={vi.fn()}
    />,
  );
  return onSubmit;
};

const type = (placeholder: string, value: string) =>
  fireEvent.change(screen.getByPlaceholderText(placeholder), {
    target: { value },
  });

describe("DeliverymanFormDialog", () => {
  it("cadastra com CPF obrigatório e botão Confirmar", async () => {
    const onSubmit = renderDialog(null);
    expect(
      screen.getByRole("dialog", { name: "Cadastro de entregador" }),
    ).toBeTruthy();
    type("Nome do entregador", "Ana");
    type("Sobrenome do entregador", "Souza");
    type("(00) 00000-0000", "85988887777");
    type("Número da CNH", "98765432100");
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() =>
      expect(
        screen
          .getByPlaceholderText("000.000.000-00")
          .getAttribute("aria-invalid"),
      ).toBe("true"),
    );
    expect(onSubmit).not.toHaveBeenCalled();

    type("000.000.000-00", "52998224725");
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: "Ana",
        lastName: "Souza",
        phone: "85988887777",
        cpf: "52998224725",
        numberQualification: "98765432100",
        accountId: null,
      }),
    );
  });

  it("edita sem exigir CPF e com botão Salvar", async () => {
    const onSubmit = renderDialog(deliveryman);
    expect(
      screen.getByRole("dialog", { name: "Editar entregador" }),
    ).toBeTruthy();
    type("Sobrenome do entregador", " Costa ");
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: "João",
        lastName: "Costa",
        phone: "85999998888",
        cpf: undefined,
        numberQualification: "12345678901",
        accountId: null,
      }),
    );
  });

  it("mostra 'Sem conta vinculada' quando não há conta", () => {
    renderDialog(deliveryman);
    expect(screen.getByRole("combobox").textContent).toBe(
      "Sem conta vinculada",
    );
  });

  it("avisa quando as contas não puderam ser carregadas", () => {
    renderDialog(deliveryman, "error");
    expect(
      screen.getByText(/Não foi possível carregar as contas de entregador/),
    ).toBeTruthy();
  });

  it("vincula a conta de acesso escolhida", async () => {
    const onSubmit = renderDialog(deliveryman);
    fireEvent.mouseDown(screen.getByRole("combobox"));
    fireEvent.click(
      within(screen.getByRole("listbox")).getByRole("option", {
        name: "João Lima (joao@fastone.com)",
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ accountId: 21 }),
      ),
    );
  });
});
