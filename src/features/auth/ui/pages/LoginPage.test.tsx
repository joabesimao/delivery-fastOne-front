import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HOME_ROUTE } from "@/shared/config/routes";
import LoginPage from "./LoginPage";

const loginState = vi.hoisted(() => ({
  login: vi.fn(),
  loading: false,
  error: "",
  onAuthenticated: undefined as (() => void) | undefined,
}));

vi.mock("../../application/useLogin", () => ({
  useLogin: (onAuthenticated: () => void) => {
    loginState.onAuthenticated = onAuthenticated;
    return loginState;
  },
}));

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path={HOME_ROUTE} element={<p>Visão Geral</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("LoginPage", () => {
  beforeEach(() => {
    loginState.login.mockReset();
    loginState.loading = false;
    loginState.error = "";
  });

  it("mostra a apresentação e o selo de acesso seguro", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { level: 1, name: "Bem-vindo(a) de volta" }),
    ).toBeTruthy();
    expect(screen.getByText("Pedidos em tempo real")).toBeTruthy();
    expect(screen.getByText("Acesso seguro e protegido")).toBeTruthy();
    expect(screen.queryByText(/recuperar senha/i)).toBeNull();
  });

  it("leva para a Visão Geral após autenticar", () => {
    renderPage();
    act(() => loginState.onAuthenticated?.());
    expect(HOME_ROUTE).toBe("/dashboard");
    expect(screen.getByText("Visão Geral")).toBeTruthy();
  });

  it("envia as credenciais digitadas", () => {
    renderPage();
    fireEvent.change(screen.getByLabelText("E-mail"), {
      target: { value: "ana@empresa.com" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), {
      target: { value: "segredo123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(loginState.login).toHaveBeenCalledWith({
      login: "ana@empresa.com",
      password: "segredo123",
    });
  });

  it("exibe o erro de login", () => {
    loginState.error = "E-mail ou senha incorretos.";
    renderPage();
    expect(screen.getByRole("alert").textContent).toContain(
      "E-mail ou senha incorretos.",
    );
  });
});
