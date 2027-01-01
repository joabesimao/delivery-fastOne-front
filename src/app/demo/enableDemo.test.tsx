import type { InternalAxiosRequestConfig } from "axios";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import httpClient from "@/shared/api/httpClient";
import {
  closeRealtimeSocket,
  getRealtimeSocket,
} from "@/shared/realtime/realtimeSocket";
import { DEMO_ACCESS_TOKEN, session } from "@/shared/session/session";
import { enableDemo } from "./enableDemo";

const { openSocket } = vi.hoisted(() => ({ openSocket: vi.fn() }));
vi.mock("socket.io-client", () => ({ io: openSocket }));

const startSession = (accessToken: string) =>
  session.start({
    accessToken,
    refreshToken: accessToken,
    user: { name: "A", email: "a@x.com", role: "admin" },
  });

describe("enableDemo", () => {
  const network = vi.fn((config: InternalAxiosRequestConfig) =>
    Promise.resolve({
      data: "rede",
      status: 200,
      statusText: "",
      headers: {},
      config,
    }),
  );

  beforeAll(() => {
    httpClient.defaults.adapter = network;
    enableDemo();
  });

  afterEach(() => {
    closeRealtimeSocket();
    session.clear();
    vi.clearAllMocks();
  });

  it("na demonstração não usa a rede nem abre o socket da API", async () => {
    startSession(DEMO_ACCESS_TOKEN);
    const { data } = await httpClient.get("/city");

    expect(data[0]).toHaveProperty("name");
    expect(getRealtimeSocket()?.connected).toBe(true);
    expect(network).not.toHaveBeenCalled();
    expect(openSocket).not.toHaveBeenCalled();
  });

  it("busca nas mensagens do chat da demonstração", async () => {
    startSession(DEMO_ACCESS_TOKEN);
    getRealtimeSocket();
    const { data } = await httpClient.get("/chat/search", {
      params: { q: "OFICINA" },
    });

    expect(data.messages).toHaveLength(1);
  });

  it("rota desconhecida falha sem usar a rede", async () => {
    startSession(DEMO_ACCESS_TOKEN);

    await expect(httpClient.get("/inexistente")).rejects.toMatchObject({
      response: { status: 404 },
    });
    expect(network).not.toHaveBeenCalled();
  });

  it("depois de sair da demonstração volta a usar a API", async () => {
    startSession(DEMO_ACCESS_TOKEN);
    await httpClient.get("/city");
    startSession("token-real");

    expect((await httpClient.get("/city")).data).toBe("rede");
  });
});
