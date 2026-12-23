import { describe, expect, it } from "vitest";
import type { Delivery } from "@/features/deliveries";
import { summarizeDistribution } from "./deliveryDistribution";

const delivery = (
  status: Delivery["status"],
  neighborhood: string | undefined,
  city: string | undefined,
) =>
  ({
    status,
    address: { neighborhood, city },
  }) as Delivery;

describe("summarizeDistribution", () => {
  it("agrupa por bairro e cidade ordenando por quantidade e depois por nome", () => {
    const result = summarizeDistribution([
      delivery("finished", "Centro", "SP"),
      delivery("actived", "Centro", "SP"),
      delivery("actived", "Bela Vista", "RJ"),
      delivery("actived", "Alvorada", "RJ"),
    ]);

    expect(result.neighborhoods).toEqual([
      { name: "Centro", value: 2 },
      { name: "Alvorada", value: 1 },
      { name: "Bela Vista", value: 1 },
    ]);
    expect(result.cities).toEqual([
      { name: "RJ", value: 2 },
      { name: "SP", value: 2 },
    ]);
  });

  it("ignora rótulos vazios, em branco ou ausentes e aplica trim", () => {
    const result = summarizeDistribution([
      delivery("actived", "  Centro ", "SP"),
      delivery("actived", "Centro", "SP"),
      delivery("actived", "   ", ""),
      delivery("actived", undefined, undefined),
    ]);

    expect(result.neighborhoods).toEqual([{ name: "Centro", value: 2 }]);
    expect(result.cities).toEqual([{ name: "SP", value: 2 }]);
  });

  it("calcula totais e distribuição geral entre finalizadas e pendentes", () => {
    const result = summarizeDistribution([
      delivery("finished", "A", "X"),
      delivery("finished", "A", "X"),
      delivery("delivered", "A", "X"),
      delivery("actived", "A", "X"),
    ]);

    expect(result.total).toBe(4);
    expect(result.finished).toBe(2);
    expect(result.overall).toEqual([
      { name: "Finalizadas", value: 2 },
      { name: "Em aberto", value: 2 },
    ]);
  });

  it("deixa cancelados fora de totais e listas e os soma em overall", () => {
    const result = summarizeDistribution([
      delivery("finished", "A", "X"),
      delivery("canceled", "B", "Y"),
      delivery("canceled", "B", "Y"),
    ]);

    expect(result.total).toBe(1);
    expect(result.neighborhoods).toEqual([{ name: "A", value: 1 }]);
    expect(result.cities).toEqual([{ name: "X", value: 1 }]);
    expect(result.overall).toEqual([
      { name: "Finalizadas", value: 1 },
      { name: "Em aberto", value: 0 },
      { name: "Cancelados", value: 2 },
    ]);
  });

  it("lida com lista vazia", () => {
    expect(summarizeDistribution([])).toEqual({
      neighborhoods: [],
      cities: [],
      total: 0,
      finished: 0,
      overall: [
        { name: "Finalizadas", value: 0 },
        { name: "Em aberto", value: 0 },
      ],
    });
  });
});
