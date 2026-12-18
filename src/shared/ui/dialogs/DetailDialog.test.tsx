import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DetailDialog from "./DetailDialog";

describe("DetailDialog", () => {
  it("mostra as seções e os campos e fecha pelo botão", () => {
    const onClose = vi.fn();
    render(
      <DetailDialog
        open
        title="Detalhes do cliente"
        sections={[
          { title: "Dados", fields: [{ label: "Nome", value: "Ana" }] },
          {
            title: "Endereço",
            fields: [{ label: "Rua", value: "Rua A", fullWidth: true }],
          },
        ]}
        onClose={onClose}
      />,
    );
    expect(
      screen.getByRole("dialog", { name: "Detalhes do cliente" }),
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Endereço" })).toBeTruthy();
    expect(screen.getByText("Ana")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(onClose).toHaveBeenCalled();
  });
});
