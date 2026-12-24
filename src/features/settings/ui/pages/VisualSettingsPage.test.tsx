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
  it("mostra o switch ligado no modo escuro", () => {
    renderPage("dark");

    const themeSwitch = screen.getByRole<HTMLInputElement>("switch", {
      name: "Modo escuro",
    });
    expect(themeSwitch.checked).toBe(true);
    expect(screen.getByText("Ativado")).toBeTruthy();
  });

  it("mostra o switch desligado no modo claro", () => {
    renderPage("light");

    const themeSwitch = screen.getByRole<HTMLInputElement>("switch", {
      name: "Modo escuro",
    });
    expect(themeSwitch.checked).toBe(false);
    expect(screen.getByText("Desativado")).toBeTruthy();
  });

  it.each<ThemeMode>(["light", "dark"])(
    "alterna o tema ao clicar no switch a partir do modo %s",
    (mode) => {
      const { toggleMode } = renderPage(mode);

      fireEvent.click(screen.getByRole("switch", { name: "Modo escuro" }));

      expect(toggleMode).toHaveBeenCalledTimes(1);
    },
  );
});
