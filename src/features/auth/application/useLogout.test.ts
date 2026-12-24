import { act } from "@testing-library/react";
import { useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ROUTES } from "@/shared/config/routes";
import { closeRealtimeSocket } from "@/shared/realtime/realtimeSocket";
import { session } from "@/shared/session/session";
import { renderHookWithQueryClient } from "@/test/renderWithQueryClient";
import { authRepository } from "../data/authRepository";
import { LOGOUT_TIMEOUT_MS, useLogout } from "./useLogout";

vi.mock("@/shared/realtime/realtimeSocket", () => ({
  closeRealtimeSocket: vi.fn(),
}));

vi.mock("@/shared/session/session", () => ({
  session: { clear: vi.fn(), isAuthenticated: vi.fn() },
}));

vi.mock("../data/authRepository", () => ({
  authRepository: { logout: vi.fn() },
}));

const renderLogout = () =>
  renderHookWithQueryClient(
    () => ({ logout: useLogout(), location: useLocation() }),
    { route: "/dashboard", withRouter: true },
  );

describe("useLogout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(session.isAuthenticated).mockReturnValue(true);
    vi.mocked(authRepository.logout).mockResolvedValue();
  });

  it("fecha o socket, limpa a sessão e navega para o login", async () => {
    const { result } = renderLogout();
    await act(() => result.current.logout());
    expect(closeRealtimeSocket).toHaveBeenCalledTimes(1);
    expect(session.clear).toHaveBeenCalledTimes(1);
    expect(result.current.location.pathname).toBe(ROUTES.login);
  });

  it("revoga o refresh token no backend antes de limpar a sessão", async () => {
    const order: string[] = [];
    vi.mocked(authRepository.logout).mockImplementation(async () => {
      order.push("logout");
    });
    vi.mocked(session.clear).mockImplementation(() => {
      order.push("clear");
    });

    const { result } = renderLogout();
    await act(() => result.current.logout());

    expect(order).toEqual(["logout", "clear"]);
  });

  it("encerra a sessão local mesmo quando o backend falha", async () => {
    vi.mocked(authRepository.logout).mockRejectedValue(new Error("offline"));

    const { result } = renderLogout();
    await act(() => result.current.logout());

    expect(session.clear).toHaveBeenCalledTimes(1);
    expect(result.current.location.pathname).toBe(ROUTES.login);
  });

  it("encerra a sessão no limite de tempo mesmo com o backend travado", async () => {
    vi.useFakeTimers();
    try {
      vi.mocked(authRepository.logout).mockReturnValue(new Promise(() => {}));
      const { result } = renderLogout();
      const logout = result.current.logout;

      let finished = false;
      const pending = logout().then(() => {
        finished = true;
      });
      await vi.advanceTimersByTimeAsync(LOGOUT_TIMEOUT_MS - 1);
      expect(session.clear).not.toHaveBeenCalled();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1);
        await pending;
      });
      expect(finished).toBe(true);
      expect(session.clear).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("ignora um segundo clique enquanto o primeiro logout está em andamento", async () => {
    const { result } = renderLogout();
    await act(() =>
      Promise.all([result.current.logout(), result.current.logout()]),
    );
    expect(authRepository.logout).toHaveBeenCalledTimes(1);
    expect(session.clear).toHaveBeenCalledTimes(1);
  });

  it("não chama o backend quando não há sessão", async () => {
    vi.mocked(session.isAuthenticated).mockReturnValue(false);

    const { result } = renderLogout();
    await act(() => result.current.logout());

    expect(authRepository.logout).not.toHaveBeenCalled();
    expect(session.clear).toHaveBeenCalledTimes(1);
  });

  it("descarta o cache de queries para o próximo usuário não ver dados da sessão anterior", async () => {
    const { result, queryClient } = renderLogout();
    queryClient.setQueryData(["deliveries", "list"], [{ id: 1 }]);
    queryClient.setQueryData(["clients", "list"], [{ id: 2 }]);

    await act(() => result.current.logout());

    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
  });
});
