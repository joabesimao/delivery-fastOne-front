import { describe, expect, it } from "vitest";
import type { RouteObject } from "react-router-dom";
import { ROUTES } from "@/shared/config/routes";
import { router } from "./router";
import type { RouteHandle } from "./routeHandle";

const PUBLIC_PATHS: string[] = [ROUTES.root, ROUTES.login, "*"];

const collectLeaves = (routes: RouteObject[]): RouteObject[] =>
  routes.flatMap((route) =>
    route.children ? collectLeaves(route.children) : [route],
  );

describe("router", () => {
  it("define handle.title em toda rota protegida", () => {
    const protectedRoutes = collectLeaves(router.routes).filter(
      (route) => route.path && !PUBLIC_PATHS.includes(route.path),
    );
    expect(protectedRoutes.length).toBeGreaterThan(0);
    for (const route of protectedRoutes) {
      expect(
        (route.handle as RouteHandle | undefined)?.title,
        route.path,
      ).toBeTruthy();
    }
  });
});
