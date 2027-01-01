import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_ACCESS_TOKEN, session } from "@/shared/session/session";
import { enterDemo, isDemoPath } from "./enterDemo";
import { watchDemo } from "./watchDemo";

const changeInOtherTab = (oldValue: string | null, newValue: string | null) =>
  window.dispatchEvent(
    new StorageEvent("storage", { key: "accessToken", oldValue, newValue }),
  );

describe("entrada na demonstração", () => {
  afterEach(() => {
    session.clear();
  });

  it("sem sessão, entra como visitante e abre o painel", () => {
    const redirect = vi.fn();
    enterDemo(redirect);

    expect(session.isDemo()).toBe(true);
    expect(redirect).toHaveBeenCalledWith("/dashboard");
  });

  it("preserva a sessão de quem já está logado", () => {
    session.start({
      accessToken: "token-real",
      refreshToken: "refresh-real",
      user: { name: "A", email: "a@x.com", role: "user" },
    });
    enterDemo(vi.fn());

    expect(session.getAccessToken()).toBe("token-real");
    expect(session.getUser().name).toBe("A");
  });

  it("reconhece o endereço com e sem barra no final", () => {
    expect(isDemoPath("/demo")).toBe(true);
    expect(isDemoPath("/demo/")).toBe(true);
    expect(isDemoPath("/dashboard")).toBe(false);
  });

  it("recarrega quando outra aba entra ou sai da demonstração", () => {
    const reload = vi.fn();
    watchDemo(reload);

    changeInOtherTab("token-real", "token-renovado");
    expect(reload).not.toHaveBeenCalled();

    changeInOtherTab(null, DEMO_ACCESS_TOKEN);
    changeInOtherTab(DEMO_ACCESS_TOKEN, "token-real");
    expect(reload).toHaveBeenCalledTimes(2);
  });
});
