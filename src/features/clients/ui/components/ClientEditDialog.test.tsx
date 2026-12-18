import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Client } from "../../domain/client";
import ClientEditDialog from "./ClientEditDialog";

const cities = [
  { id: 1, name: "Recife" },
  { id: 2, name: "Olinda" },
];
const neighborhoods = [
  { id: 1, name: "Boa Viagem", cityId: 1, cityName: "Recife" },
  { id: 2, name: "Carmo", cityId: 2, cityName: "Olinda" },
  { id: 3, name: "Pina", cityId: 1, cityName: "Recife" },
];

const client = (neighborhood: string, city = "Recife"): Client => ({
  id: 7,
  name: "Maria Silva",
  cpf: "52998224725",
  phone: "81988887777",
  active: true,
  registerId: null,
  address: {
    street: "Rua A",
    neighborhood,
    numberHouse: "10",
    reference: "",
    city,
  },
});

const renderDialog = (current: Client) => {
  const onSubmit = vi.fn().mockResolvedValue(true);
  render(
    <ClientEditDialog
      open
      busy={false}
      client={current}
      cities={cities}
      neighborhoods={neighborhoods}
      onSubmit={onSubmit}
      onClose={vi.fn()}
    />,
  );
  return onSubmit;
};

const chooseOption = (combobox: HTMLElement, option: string) => {
  fireEvent.mouseDown(combobox);
  fireEvent.click(screen.getByRole("option", { name: option }));
};

describe("ClientEditDialog", () => {
  it("mostra bairro e cidade como seleções preenchidas", () => {
    renderDialog(client("Pina"));
    const [neighborhood, city] = screen.getAllByRole("combobox");
    expect(neighborhood.textContent).toBe("Pina");
    expect(city.textContent).toBe("Recife");
  });

  it("limpa o bairro ao trocar para uma cidade que não o contém", () => {
    renderDialog(client("Pina"));
    const [neighborhood, city] = screen.getAllByRole("combobox");
    chooseOption(city, "Olinda");
    expect(neighborhood.textContent).not.toBe("Pina");
    fireEvent.mouseDown(neighborhood);
    expect(screen.getByRole("option", { name: "Carmo" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "Pina" })).toBeNull();
  });

  it("mantém o bairro legado como opção e salva sem forçar troca", async () => {
    const onSubmit = renderDialog(client("Bairro Antigo"));
    const [neighborhood] = screen.getAllByRole("combobox");
    expect(neighborhood.textContent).toBe("Bairro Antigo");
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0].address).toMatchObject({
      neighborhood: "Bairro Antigo",
      city: "Recife",
    });
  });

  it("envia os nomes escolhidos", async () => {
    const onSubmit = renderDialog(client("Pina"));
    const [neighborhood, city] = screen.getAllByRole("combobox");
    chooseOption(city, "Olinda");
    chooseOption(neighborhood, "Carmo");
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0].address).toMatchObject({
      neighborhood: "Carmo",
      city: "Olinda",
    });
  });
});
