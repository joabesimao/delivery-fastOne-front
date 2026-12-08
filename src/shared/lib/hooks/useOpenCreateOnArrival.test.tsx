import type { ReactNode } from "react";
import { renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import {
  OPEN_CREATE_STATE,
  useOpenCreateOnArrival,
} from "./useOpenCreateOnArrival";

const renderWithState = (state: unknown) => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[{ pathname: "/lista", state }]}>
      {children}
    </MemoryRouter>
  );
  return renderHook(() => useOpenCreateOnArrival(), { wrapper });
};

describe("useOpenCreateOnArrival", () => {
  it("indica abrir o cadastro quando a navegação pede", () => {
    expect(renderWithState(OPEN_CREATE_STATE).result.current).toBe(true);
  });

  it("não abre sem o state", () => {
    expect(renderWithState(null).result.current).toBe(false);
  });
});
