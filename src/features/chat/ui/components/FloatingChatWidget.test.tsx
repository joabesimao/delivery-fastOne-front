import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { makeChatMessage, makeChatSession } from "@/test/chatFixtures";
import FloatingChatWidget from "./FloatingChatWidget";

const closeSpy = vi.fn();

vi.mock("../../application/useChatWidget", () => ({
  useChatWidget: () => {
    const [open, setOpen] = useState(false);
    return {
      open,
      openWidget: () => setOpen(true),
      closeWidget: () => {
        closeSpy();
        setOpen(false);
      },
      unreadTotal: 3,
      unreadByStore: {},
      changeStore: vi.fn(),
      channel: {
        session: makeChatSession(),
        selectedUnitId: "10",
        messages: [makeChatMessage({ text: "bom dia" })],
        loading: false,
        error: null,
      },
      composer: {
        text: "",
        attachment: null,
        canSend: false,
        setText: vi.fn(),
        attach: vi.fn(),
        clearAttachment: vi.fn(),
        send: vi.fn(),
      },
    };
  },
}));

const fab = () => screen.getByRole("button", { name: "Abrir chat" });

describe("FloatingChatWidget", () => {
  it("fechado mostra só o botão com as não lidas", () => {
    render(<FloatingChatWidget />);

    expect(fab()).toBeTruthy();
    expect(screen.getByText("3")).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("abre o painel no lugar do botão e move o foco para ele", () => {
    render(<FloatingChatWidget />);

    fireEvent.click(fab());

    const dialog = screen.getByRole("dialog", { name: "Chat entre lojas" });
    expect(document.activeElement).toBe(dialog);
    expect(screen.queryByRole("button", { name: "Abrir chat" })).toBeNull();
    expect(screen.getByText("bom dia")).toBeTruthy();
  });

  it("Esc fecha o painel e devolve o foco ao botão", () => {
    render(<FloatingChatWidget />);
    fireEvent.click(fab());

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(fab());
  });

  it("o botão fechar fecha o painel", () => {
    closeSpy.mockClear();
    render(<FloatingChatWidget />);
    fireEvent.click(fab());

    fireEvent.click(screen.getByRole("button", { name: "Fechar chat" }));

    expect(closeSpy).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
