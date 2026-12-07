import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import useRouteTitle from "./useRouteTitle";

const Title = () => <h1>{useRouteTitle()}</h1>;

const renderAt = (
  path: string,
  routes: Parameters<typeof createMemoryRouter>[0],
) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
};

describe("useRouteTitle", () => {
  it("usa o título do último match com handle", () => {
    renderAt("/pai/filho", [
      {
        path: "/pai",
        handle: { title: "Pai" },
        children: [
          { path: "filho", handle: { title: "Filho" }, element: <Title /> },
        ],
      },
    ]);
    expect(screen.getByRole("heading").textContent).toBe("Filho");
  });

  it("cai no título do pai quando o filho não tem handle", () => {
    renderAt("/pai/filho", [
      {
        path: "/pai",
        handle: { title: "Pai" },
        children: [{ path: "filho", element: <Title /> }],
      },
    ]);
    expect(screen.getByRole("heading").textContent).toBe("Pai");
  });

  it("usa fastOne como fallback", () => {
    renderAt("/", [{ path: "/", element: <Title /> }]);
    expect(screen.getByRole("heading").textContent).toBe("fastOne");
  });
});
