import { describe, expect, it } from "vitest";
import { matchesSearch, normalizeSearch } from "./search";

describe("search", () => {
  it("normaliza acentos, caixa e espaços", () => {
    expect(normalizeSearch("  São JOÃO ")).toBe("sao joao");
  });

  it("aceita tudo com busca vazia", () => {
    expect(matchesSearch("  ", ["qualquer"])).toBe(true);
  });

  it("procura o termo em qualquer valor e ignora nulos", () => {
    expect(matchesSearch("joao", [null, "São João"])).toBe(true);
    expect(matchesSearch("centro", [undefined, "Aldeota"])).toBe(false);
  });
});
