import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Client } from "../../domain/client";
import ClientDetailsDialog from "./ClientDetailsDialog";

const client: Client = {
  id: 1,
  name: "Ana Souza",
  cpf: "12345678909",
  phone: "85999998888",
  active: false,
  registerId: 3,
  address: {
    street: "Rua A",
    neighborhood: "Centro",
    numberHouse: "10",
    reference: "",
    city: "Fortaleza",
  },
};

describe("ClientDetailsDialog", () => {
  it("mostra os dados formatados e o endereço", () => {
    render(<ClientDetailsDialog open client={client} onClose={vi.fn()} />);
    expect(screen.getByText("123.456.789-09")).toBeTruthy();
    expect(screen.getByText("(85)99999-8888")).toBeTruthy();
    expect(screen.getByText("Inativo")).toBeTruthy();
    expect(screen.getByText("Fortaleza")).toBeTruthy();
    expect(screen.getAllByText("—")).toHaveLength(1);
  });
});
