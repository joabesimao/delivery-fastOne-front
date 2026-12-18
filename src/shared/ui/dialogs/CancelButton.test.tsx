import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CancelButton from "./CancelButton";

describe("CancelButton", () => {
  it("mostra o rótulo padrão", () => {
    render(<CancelButton />);

    expect(screen.getByRole("button", { name: "Cancelar" })).toBeTruthy();
  });

  it("aplica o sx do chamador junto com o estilo base", () => {
    render(<CancelButton sx={{ width: "123px" }} />);

    const button = screen.getByRole("button", { name: "Cancelar" });
    expect(getComputedStyle(button).width).toBe("123px");
  });
});
