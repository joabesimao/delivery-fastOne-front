import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ROUTES } from "@/shared/config/routes";
import { buildNavItems } from "./navigation/navItems";
import SideNav from "./SideNav";

const renderNav = (pathname: string, unread = 0) => {
  const onNavigate = vi.fn();
  render(
    <SideNav
      items={buildNavItems("admin", unread)}
      pathname={pathname}
      onNavigate={onNavigate}
    />,
  );
  return { onNavigate, nav: screen.getByRole("navigation") };
};

describe("SideNav", () => {
  it("marca o item ativo com aria-current", () => {
    renderNav(ROUTES.chat);
    expect(
      screen.getByRole("button", { name: "Chat" }).getAttribute("aria-current"),
    ).toBe("page");
    expect(
      screen
        .getByRole("button", { name: "Dashboard" })
        .getAttribute("aria-current"),
    ).toBeNull();
  });

  it("abre o grupo que contém a rota ativa", () => {
    renderNav(ROUTES.registerOilChange);
    expect(
      screen
        .getByRole("button", { name: "Frota" })
        .getAttribute("aria-expanded"),
    ).toBe("true");
    expect(
      screen
        .getByRole("button", { name: "Cadastros" })
        .getAttribute("aria-expanded"),
    ).toBe("false");
  });

  it("navega ao clicar em um filho", () => {
    const { onNavigate, nav } = renderNav(ROUTES.registerOilChange);
    fireEvent.mouseEnter(nav);
    fireEvent.click(screen.getByRole("button", { name: "Veículos" }));
    expect(onNavigate).toHaveBeenCalledWith(ROUTES.registerVehicle);
  });

  it("mostra 99+ no badge do chat", () => {
    renderNav(ROUTES.dashboard, 150);
    expect(screen.getByText("99+")).toBeTruthy();
  });

  it("expande no hover e recolhe com Escape", () => {
    const { nav } = renderNav(ROUTES.dashboard);
    expect(nav.getAttribute("data-expanded")).toBe("false");
    fireEvent.mouseEnter(nav);
    expect(nav.getAttribute("data-expanded")).toBe("true");
    expect(screen.getByText("fastOne")).toBeTruthy();
    fireEvent.keyDown(nav, { key: "Escape" });
    expect(nav.getAttribute("data-expanded")).toBe("false");
  });

  it("expande ao clicar no ícone de um grupo recolhido", () => {
    const { nav } = renderNav(ROUTES.dashboard);
    fireEvent.click(screen.getByRole("button", { name: "Cadastros" }));
    expect(nav.getAttribute("data-expanded")).toBe("true");
    expect(
      screen
        .getByRole("button", { name: "Cadastros" })
        .getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("mantém expandido quando o foco sai sem destino e o mouse está sobre o menu", () => {
    const { nav } = renderNav(ROUTES.dashboard);
    fireEvent.mouseEnter(nav);
    fireEvent.focus(screen.getByRole("button", { name: "Chat" }));
    fireEvent.blur(screen.getByRole("button", { name: "Chat" }), {
      relatedTarget: null,
    });
    expect(nav.getAttribute("data-expanded")).toBe("true");
  });

  it("recolhe com Escape quando o foco está dentro do menu", () => {
    const { nav } = renderNav(ROUTES.dashboard);
    const chat = screen.getByRole("button", { name: "Chat" });
    fireEvent.focus(chat);
    expect(nav.getAttribute("data-expanded")).toBe("true");
    fireEvent.keyDown(chat, { key: "Escape" });
    expect(nav.getAttribute("data-expanded")).toBe("false");
  });

  it("recolhe quando o foco sai para fora do menu", () => {
    const { nav } = renderNav(ROUTES.dashboard);
    const chat = screen.getByRole("button", { name: "Chat" });
    fireEvent.focus(chat);
    fireEvent.blur(chat, { relatedTarget: document.body });
    expect(nav.getAttribute("data-expanded")).toBe("false");
  });

  it("variante drawer fica sempre expandida", () => {
    render(
      <SideNav
        variant="drawer"
        items={buildNavItems("admin", 0)}
        pathname={ROUTES.dashboard}
        onNavigate={vi.fn()}
      />,
    );
    expect(screen.getByRole("navigation").getAttribute("data-expanded")).toBe(
      "true",
    );
  });

  it("abre o grupo ao trocar para uma rota dele", () => {
    const items = buildNavItems("admin", 0);
    const onNavigate = vi.fn();
    const { rerender } = render(
      <SideNav
        items={items}
        pathname={ROUTES.dashboard}
        onNavigate={onNavigate}
      />,
    );
    const frota = () => screen.getByRole("button", { name: "Frota" });
    expect(frota().getAttribute("aria-expanded")).toBe("false");
    rerender(
      <SideNav
        items={items}
        pathname={ROUTES.fuelRefills}
        onNavigate={onNavigate}
      />,
    );
    expect(frota().getAttribute("aria-expanded")).toBe("true");
  });

  it("recolhe manualmente um grupo aberto", () => {
    const { nav } = renderNav(ROUTES.registerOilChange);
    fireEvent.mouseEnter(nav);
    const frota = screen.getByRole("button", { name: "Frota" });
    fireEvent.click(frota);
    expect(frota.getAttribute("aria-expanded")).toBe("false");
  });
});
