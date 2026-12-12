import { QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { downloadTextFile } from "@/shared/lib/downloadFile";
import useRealtimeSocket from "@/shared/realtime/useRealtimeSocket";
import { createFakeSocket } from "@/test/fakeSocket";
import { createTestQueryClient } from "@/test/renderWithQueryClient";
import { useToast } from "@/shared/ui/feedback/useToast";
import { deliveriesRepository } from "../../data/deliveriesRepository";
import { defaultRankingFilters } from "../../domain/deliverymanRanking";
import DeliverymanRankingPage from "./DeliverymanRankingPage";

vi.mock("@/shared/realtime/useRealtimeSocket", () => ({ default: vi.fn() }));
vi.mock("@/shared/lib/downloadFile", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/shared/lib/downloadFile")>()),
  downloadTextFile: vi.fn(),
}));
vi.mock("@/shared/ui/feedback/useToast", () => {
  const toast = { success: vi.fn(), error: vi.fn() };
  return { useToast: () => toast };
});
vi.mock("../../data/deliveriesRepository", () => ({
  deliveriesRepository: { ranking: vi.fn() },
}));

const rankingPage = {
  items: [{ deliverymanId: 1, deliverymanName: "Ana", totalDeliveries: 3 }],
  page: 1,
  totalDeliveries: 3,
  totalItems: 1,
  totalPages: 1,
};

const renderPage = () =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <DeliverymanRankingPage />
    </QueryClientProvider>,
  );

const lastRankingCall = () =>
  vi.mocked(deliveriesRepository.ranking).mock.lastCall?.[0];

describe("DeliverymanRankingPage", () => {
  let socket: ReturnType<typeof createFakeSocket>;
  const defaults = defaultRankingFilters();

  beforeEach(() => {
    vi.clearAllMocks();
    socket = createFakeSocket();
    vi.mocked(useRealtimeSocket).mockReturnValue(socket as never);
    vi.mocked(deliveriesRepository.ranking).mockResolvedValue(rankingPage);
  });

  it("recarrega com os filtros aplicados ao receber evento em tempo real", async () => {
    renderPage();
    await screen.findByText("Ana");

    fireEvent.change(screen.getByLabelText("Data inicial"), {
      target: { value: "2020-01-01" },
    });
    act(() => socket.emit("delivery:changed"));

    await waitFor(() =>
      expect(deliveriesRepository.ranking).toHaveBeenCalledTimes(2),
    );
    expect(lastRankingCall()).toEqual({ ...defaults, page: 1 });
  });

  it("exporta o CSV com os filtros aplicados, não com o rascunho", async () => {
    renderPage();
    await screen.findByText("Ana");

    fireEvent.change(screen.getByLabelText("Data inicial"), {
      target: { value: "2020-01-01" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Exportar CSV" }));

    await waitFor(() => expect(downloadTextFile).toHaveBeenCalled());
    expect(lastRankingCall()).toMatchObject({
      startDate: defaults.startDate,
      endDate: defaults.endDate,
    });
    expect(vi.mocked(downloadTextFile).mock.lastCall?.[1]).toContain(
      defaults.startDate,
    );
  });

  it("aplica o rascunho ao clicar em Atualizar ranking", async () => {
    renderPage();
    await screen.findByText("Ana");

    fireEvent.change(screen.getByLabelText("Data inicial"), {
      target: { value: "2020-01-01" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Atualizar ranking" }));

    await waitFor(() =>
      expect(lastRankingCall()).toMatchObject({ startDate: "2020-01-01" }),
    );
  });

  it("numera a posição considerando a página atual", async () => {
    vi.mocked(deliveriesRepository.ranking).mockImplementation(async (q) =>
      q.page === 2
        ? {
            ...rankingPage,
            items: [
              { deliverymanId: 9, deliverymanName: "Bia", totalDeliveries: 1 },
            ],
            page: 2,
            totalItems: defaults.pageSize + 1,
            totalPages: 2,
          }
        : { ...rankingPage, totalItems: defaults.pageSize + 1, totalPages: 2 },
    );
    renderPage();
    await screen.findByText("Ana");
    expect(screen.getByText("1º")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /next page/i }));

    await screen.findByText("Bia");
    expect(screen.getByText(`${defaults.pageSize + 1}º`)).toBeTruthy();
  });

  it("volta para a primeira página ao trocar a quantidade por página", async () => {
    renderPage();
    await screen.findByText("Ana");

    fireEvent.mouseDown(
      screen.getByRole("combobox", { name: /linhas por página/i }),
    );
    fireEvent.click(screen.getByRole("option", { name: "25" }));

    await waitFor(() =>
      expect(lastRankingCall()).toMatchObject({ page: 1, pageSize: 25 }),
    );
  });

  it("avisa por toast quando a exportação falha, mantendo a lista", async () => {
    renderPage();
    await screen.findByText("Ana");
    vi.mocked(deliveriesRepository.ranking).mockRejectedValueOnce(
      new Error("falhou"),
    );

    fireEvent.click(screen.getByRole("button", { name: "Exportar CSV" }));

    await waitFor(() =>
      expect(useToast().error).toHaveBeenCalledWith(
        "Erro ao exportar CSV do ranking.",
      ),
    );
    expect(screen.getByText("Ana")).toBeTruthy();
  });
});
