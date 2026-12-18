import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import OilChangeIntervalForm from "./OilChangeIntervalForm";

const renderForm = (saving = false) => {
  const onSave = vi.fn();
  render(
    <OilChangeIntervalForm
      initialIntervalKm="5000"
      saving={saving}
      onSave={onSave}
    />,
  );
  return { onSave };
};

describe("OilChangeIntervalForm", () => {
  it("liga o campo ao título da configuração", () => {
    renderForm();

    const input = screen.getByRole("spinbutton", {
      name: "Intervalo de troca de óleo",
    }) as HTMLInputElement;
    expect(input.value).toBe("5000");
  });

  it("explica que o intervalo vale apenas para novas trocas", () => {
    renderForm();
    expect(
      screen.getByText(/Vale apenas para trocas lançadas a partir de agora/),
    ).toBeTruthy();
  });

  it("envia o valor digitado ao salvar", () => {
    const { onSave } = renderForm();

    fireEvent.change(
      screen.getByRole("spinbutton", { name: "Intervalo de troca de óleo" }),
      { target: { value: "8000" } },
    );
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSave).toHaveBeenCalledWith("8000");
  });

  it("bloqueia o botão enquanto salva", () => {
    renderForm(true);

    expect(
      (screen.getByRole("button", { name: "Salvando" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });
});
