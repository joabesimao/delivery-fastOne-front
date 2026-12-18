import { describe, expect, it } from "vitest";
import { deliverymanForVehicle } from "./vehicleDeliveryman";

const options = [
  { value: "1", label: "Carlos" },
  { value: "2", label: "Ana" },
];
const map = new Map([
  ["10", "1"],
  ["20", "9"],
]);

describe("deliverymanForVehicle", () => {
  it("retorna o entregador vinculado ao veículo", () => {
    expect(deliverymanForVehicle(map, options, "10")).toBe("1");
  });

  it("ignora entregador que não está nas opções", () => {
    expect(deliverymanForVehicle(map, options, "20")).toBeUndefined();
  });

  it("retorna undefined sem vínculo ou sem mapa", () => {
    expect(deliverymanForVehicle(map, options, "30")).toBeUndefined();
    expect(deliverymanForVehicle(undefined, options, "10")).toBeUndefined();
  });
});
