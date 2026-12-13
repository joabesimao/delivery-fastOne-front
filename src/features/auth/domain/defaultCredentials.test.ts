import { afterEach, describe, expect, it, vi } from "vitest";

const loadDefaults = async () => {
  vi.resetModules();
  const { DEFAULT_CREDENTIALS } = await import("./credentials");
  return DEFAULT_CREDENTIALS;
};

describe("DEFAULT_CREDENTIALS", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("em produção nunca pré-preenche a senha", async () => {
    vi.stubEnv("DEV", false);
    vi.stubEnv("VITE_DEFAULT_LOGIN", "admin");
    vi.stubEnv("VITE_DEFAULT_PASSWORD", "segredo-demo");

    expect(await loadDefaults()).toEqual({ login: "admin", password: "" });
  });

  it("em desenvolvimento usa as variáveis do .env", async () => {
    vi.stubEnv("DEV", true);
    vi.stubEnv("VITE_DEFAULT_LOGIN", "admin");
    vi.stubEnv("VITE_DEFAULT_PASSWORD", "segredo-demo");

    expect(await loadDefaults()).toEqual({
      login: "admin",
      password: "segredo-demo",
    });
  });

  it("sem variáveis começa vazio, sem login padrão", async () => {
    vi.stubEnv("DEV", true);
    vi.stubEnv("VITE_DEFAULT_LOGIN", undefined);
    vi.stubEnv("VITE_DEFAULT_PASSWORD", undefined);

    expect(await loadDefaults()).toEqual({ login: "", password: "" });
  });
});
