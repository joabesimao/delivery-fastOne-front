import { describe, expect, it } from "vitest";
import {
  deliveryDeliverymanName,
  deliveryStreetLine,
  DELIVERY_STATUS_LABEL,
  isCanceledDelivery,
  isFinishedDelivery,
  isOpenDelivery,
  type Delivery,
} from "./delivery";

describe("isFinishedDelivery", () => {
  it("só 'finished' é finalizada", () => {
    const finished = isFinishedDelivery({ status: "finished" } as Delivery);
    const delivered = isFinishedDelivery({ status: "delivered" } as Delivery);
    const active = isFinishedDelivery({ status: "actived" } as Delivery);

    expect([finished, delivered, active]).toEqual([true, false, false]);
  });
});

describe("deliveryDeliverymanName", () => {
  it("junta nome e sobrenome e remove espaços sobrando", () => {
    expect(deliveryDeliverymanName({ name: "Ana", lastName: "Souza" })).toBe(
      "Ana Souza",
    );
    expect(deliveryDeliverymanName({ name: "Ana", lastName: "" })).toBe("Ana");
  });
});

describe("deliveryStreetLine", () => {
  it("formata rua e número", () => {
    expect(
      deliveryStreetLine({
        street: "Rua A",
        numberHouse: "12",
        neighborhood: "",
        city: "",
        reference: "",
      }),
    ).toBe("Rua A, 12");
  });
});

describe("isOpenDelivery e isCanceledDelivery", () => {
  it("aberto é aguardando aceite ou em trânsito", () => {
    const open = (status: Delivery["status"]) =>
      isOpenDelivery({ status } as Delivery);

    expect([
      open("actived"),
      open("delivered"),
      open("finished"),
      open("canceled"),
    ]).toEqual([true, true, false, false]);
  });

  it("só 'canceled' é cancelado e tem rótulo", () => {
    expect(isCanceledDelivery({ status: "canceled" } as Delivery)).toBe(true);
    expect(isCanceledDelivery({ status: "finished" } as Delivery)).toBe(false);
    expect(DELIVERY_STATUS_LABEL.canceled).toBe("Cancelado");
  });
});
