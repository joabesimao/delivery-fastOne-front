import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ThemeModeContext,
  type ThemeMode,
} from "@/shared/theme/ThemeModeContext";
import VisualSettingsPage from "./VisualSettingsPage";

const renderPage = (mode: ThemeMode) => {
  const toggleMode = vi.fn();
  render(
    <ThemeModeContext.Provider value={{ mode, toggleMode }}>
      <VisualSettingsPage />
    </ThemeModeContext.Provider>,
  );
  return { toggleMode };
};

describe("VisualSettingsPage", () => {
  it("marca o tema atual", () => {
    renderPage("dark");

    expect(screen.getByText("Modo escuro ativado")).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: "Escuro" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      screen
        .getByRole("button", { name: "Claro" })
        .getAttribute("aria-pressed"),
    ).toBe("false");
  });

  it("troca o tema ao escolher a outra opção", () => {
    const { toggleMode } = renderPage("light");

    fireEvent.click(screen.getByRole("button", { name: "Escuro" }));

    expect(toggleMode).toHaveBeenCalledTimes(1);
  });

  it("não troca o tema ao clicar na opção já escolhida", () => {
    const { toggleMode } = renderPage("light");

    fireEvent.click(screen.getByRole("button", { name: "Claro" }));

    expect(toggleMode).not.toHaveBeenCalled();
  });
});
