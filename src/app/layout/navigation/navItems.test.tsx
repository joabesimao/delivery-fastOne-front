import { describe, expect, it } from "vitest";
import { ROUTES } from "@/shared/config/routes";
import {
  buildNavItems,
  findActiveGroup,
  flattenNavItems,
  isNavItemActive,
} from "./navItems";

const findItem = (label: string, role: string | null = "user") =>
  flattenNavItems(buildNavItems(role, 0)).find((item) => item.label === label);

const findGroup = (label: string, role: string | null = "user") =>
  buildNavItems(role, 0).find((item) => item.label === label);

describe("buildNavItems", () => {
  it("mostra Relatórios ativo também no ranking de entregadores", () => {
    const item = findItem("Relatórios");
    expect(item?.path).toBe(ROUTES.deliveryReports);
    expect(isNavItemActive(item!, ROUTES.deliverymanReports)).toBe(true);
  });

  it("mantém Localidades ativo na aba de bairros", () => {
    const item = findItem("Localidades");
    expect(isNavItemActive(item!, ROUTES.registerNeighborhoods)).toBe(true);
  });

  it.each(["admin", "gerente_estoque"])(
    "mostra Configurações de Frota para %s",
    (role) => {
      expect(findItem("Configurações de Frota", role)).toBeDefined();
    },
  );

  it.each(["admin", "gerente_estoque", "user", null])(
    "não mostra Produtos para %s",
    (role) => {
      const items = flattenNavItems(buildNavItems(role, 0));
      expect(items.some((item) => item.path === ROUTES.products)).toBe(false);
    },
  );

  it.each(["entregador", "user", null])(
    "esconde Configurações de Frota para %s",
    (role) => {
      expect(findItem("Configurações de Frota", role)).toBeUndefined();
    },
  );

  it("mostra Usuários dentro de Cadastros só para admin", () => {
    const labels = (role: string) =>
      findGroup("Cadastros", role)?.children?.map((child) => child.label);
    expect(labels("admin")).toContain("Usuários");
    expect(labels("user")).not.toContain("Usuários");
  });

  it("mostra Configurações de Frota dentro de Frota só para gerentes", () => {
    const labels = (role: string) =>
      findGroup("Frota", role)?.children?.map((child) => child.label);
    expect(labels("gerente_estoque")).toContain("Configurações de Frota");
    expect(labels("user")).not.toContain("Configurações de Frota");
  });

  it("não mostra grupos sem filhos visíveis", () => {
    const items = buildNavItems("user", 0).filter((item) => item.children);
    expect(items.every((item) => item.children!.length > 0)).toBe(true);
  });

  it("mantém Clientes e Entregadores ativos nos cadastros", () => {
    expect(isNavItemActive(findItem("Clientes")!, ROUTES.registerClient)).toBe(
      true,
    );
    expect(
      isNavItemActive(findItem("Entregadores")!, ROUTES.registerDeliveryman),
    ).toBe(true);
  });
});

describe("findActiveGroup", () => {
  const items = buildNavItems("admin", 0);

  it("retorna Frota na rota de cadastro de troca de óleo", () => {
    expect(findActiveGroup(items, ROUTES.registerOilChange)).toBe("Frota");
  });

  it("retorna Cadastros na rota de cadastro de cliente", () => {
    expect(findActiveGroup(items, ROUTES.registerClient)).toBe("Cadastros");
  });

  it("retorna undefined fora de grupos", () => {
    expect(findActiveGroup(items, ROUTES.chat)).toBeUndefined();
  });

  it("marca o grupo como ativo quando um filho está ativo", () => {
    const group = items.find((item) => item.label === "Frota")!;
    expect(isNavItemActive(group, ROUTES.fuelRefills)).toBe(true);
    expect(isNavItemActive(group, ROUTES.chat)).toBe(false);
  });
});
