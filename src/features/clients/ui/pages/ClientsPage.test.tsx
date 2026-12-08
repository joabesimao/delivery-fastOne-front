import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ROUTES } from "@/shared/config/routes";
import { OPEN_CREATE_STATE } from "@/shared/lib/hooks/useOpenCreateOnArrival";
import ClientsPage from "./ClientsPage";

const registerMock = vi.hoisted(() => vi.fn());

vi.mock("../../application/clientQueries", () => ({
  useClients: () => ({ data: [], isPending: false, isError: false }),
  useRegisterClient: () => ({ mutateAsync: registerMock, isPending: false }),
  useUpdateClient: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useSetClientActive: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock("@/features/cities", () => ({
  useCities: () => ({ data: [{ id: 1, name: "Fortaleza" }] }),
}));

vi.mock("@/features/neighborhoods", () => ({
  useNeighborhoods: () => ({
    data: [{ id: 1, name: "Centro", cityId: 1, cityName: "Fortaleza" }],
  }),
}));

vi.mock("@/shared/ui/feedback/useToast", () => {
  const toast = { success: vi.fn(), error: vi.fn() };
  return { useToast: () => toast };
});

const DeliveriesProbe = () => (
  <pre data-testid="deliveries-state">
    {JSON.stringify(useLocation().state)}
  </pre>
);

const renderPage = (state: unknown = null) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: ROUTES.clients, state }]}>
      <Routes>
        <Route path={ROUTES.clients} element={<ClientsPage />} />
        <Route path={ROUTES.deliveries} element={<DeliveriesProbe />} />
      </Routes>
    </MemoryRouter>,
  );

const chooseOption = (combobox: HTMLElement, option: string) => {
  fireEvent.mouseDown(combobox);
  fireEvent.click(screen.getByRole("option", { name: option }));
};

const fillRegistration = () => {
  const dialog = screen.getByRole("dialog", { name: "Cadastro de cliente" });
  const type = (placeholder: string, value: string) =>
    fireEvent.change(within(dialog).getByPlaceholderText(placeholder), {
      target: { value },
    });
  type("Nome completo do cliente", "Ana Souza");
  type("000.000.000-00", "52998224725");
  type("(00) 00000-0000", "85999998888");
  type("Nome da rua", "Rua A");
  type("Nº", "10");
  const [city, neighborhood] = within(dialog).getAllByRole("combobox");
  chooseOption(city, "Fortaleza");
  chooseOption(neighborhood, "Centro");
  fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar" }));
};

describe("ClientsPage", () => {
  beforeEach(() => {
    registerMock.mockReset();
  });

  it("abre o cadastro ao chegar pelo redirecionamento", () => {
    renderPage(OPEN_CREATE_STATE);
    expect(
      screen.getByRole("dialog", { name: "Cadastro de cliente" }),
    ).toBeTruthy();
  });

  it("cadastra, oferece a entrega e leva para entregas com o cliente", async () => {
    registerMock.mockResolvedValue({ id: 42 });
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Cadastrar cliente" }));
    fillRegistration();

    const offer = await screen.findByRole("dialog", {
      name: "Realizar entrega?",
    });
    expect(registerMock).toHaveBeenCalled();
    fireEvent.click(within(offer).getByRole("button", { name: "Sim" }));

    const state = JSON.parse(
      (await screen.findByTestId("deliveries-state")).textContent ?? "null",
    );
    expect(state).toMatchObject({
      openCreate: true,
      clientData: { id: 42, clientData: { name: "Ana Souza" } },
    });
  });

  it("mantém o cadastro aberto e não oferece entrega quando falha", async () => {
    registerMock.mockImplementation(async () => {
      throw new Error("falhou");
    });
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Cadastrar cliente" }));
    fillRegistration();

    await waitFor(() => expect(registerMock).toHaveBeenCalled());
    expect(
      screen.getByRole("dialog", { name: "Cadastro de cliente" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("dialog", { name: "Realizar entrega?" }),
    ).toBeNull();
  });
});
