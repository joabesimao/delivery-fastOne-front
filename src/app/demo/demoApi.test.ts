import { beforeEach, describe, expect, it } from "vitest";
import { createDemoApi, type DemoApi } from "./demoApi";
import { createDemoData, type DemoData } from "./demoData";

const NOW = new Date("2026-12-15T18:00:00Z");
const TODAY = { startDate: "2026-12-15", endDate: "2026-12-15" };
const WEEK = { startDate: "2026-12-09", endDate: "2026-12-15" };

describe("demoApi", () => {
  let data: DemoData;
  let api: DemoApi;

  const call = <T = unknown>(
    method: string,
    path: string,
    {
      params = {},
      body = {},
    }: {
      params?: Record<string, string>;
      body?: Record<string, unknown>;
    } = {},
  ): T => {
    const response = api({ method, path, params, body });
    expect(response.found).toBe(true);
    return response.data as T;
  };

  beforeEach(() => {
    data = createDemoData(NOW);
    api = createDemoApi(data);
  });

  it("gera sempre os mesmos dados para a mesma data", () => {
    expect(createDemoData(NOW)).toEqual(createDemoData(NOW));
  });

  it("não cria pedidos no futuro", () => {
    for (const { data: createdAt } of data.orders)
      expect(Date.parse(createdAt)).toBeLessThanOrEqual(NOW.getTime());
  });

  it("cria, edita e exclui em um cadastro", () => {
    const { id } = call<{ id: number }>("post", "/city", {
      body: { name: "Eusébio" },
    });
    call("put", `/city/${id}`, { body: { name: "Aquiraz" } });
    expect(call("get", "/city")).toContainEqual({ id, name: "Aquiraz" });

    call("delete", `/city/${id}`);
    expect(call("get", "/city")).not.toContainEqual({ id, name: "Aquiraz" });
  });

  it("devolve cópias, sem expor os dados internos", () => {
    const cities = call<{ name: string }[]>("get", "/city");
    cities[0].name = "Alterada";
    expect(data.cities[0].name).not.toBe("Alterada");
  });

  it("cadastra um cliente e cria um pedido para ele", () => {
    const { id: registerId } = call<{ id: number }>("post", "/register", {
      body: {
        client: { name: "Cliente Novo", cpf: "1", phone: "2" },
        address: { street: "Rua A", neighborhood: "Aldeota" },
      },
    });
    const order = call<{ id: number }>("post", "/orderDelivery", {
      body: { registerId, quantity: "2", amount: 50 },
    });
    expect(call("get", "/orderDelivery")).toContainEqual(
      expect.objectContaining({
        id: order.id,
        status: "actived",
        deliveryman: null,
        Register: expect.objectContaining({
          client: expect.objectContaining({ name: "Cliente Novo" }),
        }),
      }),
    );
  });

  it("finalizar um pedido soma no faturamento do dia", () => {
    const revenue = () =>
      call<{ metrics: { deliveredRevenue: number } }>(
        "get",
        "/dashboard/overview",
        { params: TODAY },
      ).metrics.deliveredRevenue;
    const open = data.orders.find(({ status }) => status === "actived")!;
    const before = revenue();

    call("put", `/orderDelivery/${open.id}`, { body: { status: "finished" } });

    expect(open.finishedAt).not.toBeNull();
    expect(revenue()).toBe(before + open.amount);
  });

  it("o desempenho e o ranking somam o mesmo total de pedidos", () => {
    const performance = call<{ days: unknown[]; totalOrders: number }>(
      "get",
      "/dashboard/performance",
      { params: WEEK },
    );
    const ranking = call<{ totalDeliveries: number }>(
      "get",
      "/orderDelivery/ranking/deliveryman",
      { params: { ...WEEK, status: "all", page: "1", pageSize: "10" } },
    );
    expect(performance.days).toHaveLength(7);
    expect(ranking.totalDeliveries).toBe(performance.totalOrders);
  });

  it("calcula a próxima troca de óleo e a distância entre abastecimentos", () => {
    const fleet = { vehicleId: 1, deliverymanId: 1 };
    expect(
      call("post", "/oil-change-log", { body: { ...fleet, km: 20000 } }),
    ).toMatchObject({ nextChangeKm: 23000, vehicle: { id: 1 } });
    const highest = Math.max(
      ...data.fuelRefills
        .filter(({ vehicleId }) => vehicleId === 1)
        .map(({ km }) => km),
    );
    expect(
      call("post", "/fuel-refill", { body: { ...fleet, km: highest + 200 } }),
    ).toMatchObject({ previousKm: highest, kmDriven: 200 });
  });

  it("filtra contas por papel e não guarda a senha", () => {
    call("post", "/account/staff", {
      body: {
        name: "Nova",
        email: "nova@demo.fastone",
        role: "user",
        password: "segredo123",
      },
    });
    const accounts = call<object[]>("get", "/account", {
      params: { role: "user" },
    });
    expect(accounts).toHaveLength(2);
    expect(JSON.stringify(data.accounts)).not.toContain("segredo123");
  });

  it("marca notificações como lidas", () => {
    call("put", "/notifications/read-all");
    expect(call("get", "/notifications/unread-count")).toEqual({
      unreadCount: 0,
    });
  });

  it("busca clientes e entregadores sem diferenciar maiúsculas", () => {
    expect(call("get", "/search", { params: { q: "RAFAEL" } })).toMatchObject({
      deliverymen: [{ name: "Rafael" }],
      clients: [],
    });
  });

  it("limpa campos opcionais omitidos na edição", () => {
    const { id, plate, model } = data.vehicles[0];
    call("put", `/vehicle/${id}`, { body: { plate, model } });
    expect(data.vehicles[0]).toMatchObject({
      plate,
      brand: null,
      deliverymanId: null,
    });
  });

  it("sinaliza rota desconhecida", () => {
    expect(
      api({ method: "get", path: "/inexistente", params: {}, body: {} }).found,
    ).toBe(false);
  });
});
