import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Neighborhood } from "../../domain/neighborhood";
import NeighborhoodFormDialog from "./NeighborhoodFormDialog";

const neighborhood: Neighborhood = {
  id: 5,
  name: "Centro",
  cityId: 1,
  cityName: "Fortaleza",
};

const renderDialog = (current: Neighborhood | null) => {
  const onSubmit = vi.fn().mockResolvedValue(true);
  render(
    <NeighborhoodFormDialog
      open
      busy={false}
      neighborhood={current}
      cities={[{ id: 1, name: "Fortaleza" }]}
      onSubmit={onSubmit}
      onClose={vi.fn()}
    />,
  );
  return onSubmit;
};

describe("NeighborhoodFormDialog", () => {
  it("exige cidade e nome no cadastro", async () => {
    const onSubmit = renderDialog(null);
    expect(
      screen.getByRole("dialog", { name: "Cadastro de bairro" }),
    ).toBeTruthy();
    expect(screen.getByText("Selecione a cidade")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(await screen.findByText("Selecione a cidade.")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("edita e envia o nome atualizado", async () => {
    const onSubmit = renderDialog(neighborhood);
    fireEvent.change(screen.getByPlaceholderText("Ex.: Centro"), {
      target: { value: " Aldeota " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ name: "Aldeota", cityId: 1 }),
    );
  });
});
