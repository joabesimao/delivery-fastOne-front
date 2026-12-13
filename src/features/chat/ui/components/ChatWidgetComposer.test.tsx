import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ChatWidgetComposer from "./ChatWidgetComposer";

const renderComposer = (
  props: Partial<Parameters<typeof ChatWidgetComposer>[0]> = {},
) => {
  const handlers = {
    onTextChange: vi.fn(),
    onAttach: vi.fn().mockResolvedValue(undefined),
    onClearAttachment: vi.fn(),
    onSend: vi.fn(),
  };
  render(
    <ChatWidgetComposer
      text=""
      attachmentName={null}
      canSend={false}
      {...handlers}
      {...props}
    />,
  );
  return handlers;
};

const sendButton = () =>
  screen.getByRole("button", { name: "Enviar mensagem" }) as HTMLButtonElement;

describe("ChatWidgetComposer", () => {
  it("nomeia os controles e bloqueia o envio sem conteúdo", () => {
    renderComposer();

    expect(screen.getByRole("textbox", { name: "Mensagem" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Anexar imagem" })).toBeTruthy();
    expect(sendButton().disabled).toBe(true);
  });

  it("envia pelo botão e por Ctrl+Enter", () => {
    const { onSend } = renderComposer({ text: "oi", canSend: true });

    fireEvent.click(sendButton());
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Mensagem" }), {
      key: "Enter",
      ctrlKey: true,
    });

    expect(onSend).toHaveBeenCalledTimes(2);
  });

  it("mostra o anexo e permite remover", () => {
    const { onClearAttachment } = renderComposer({
      attachmentName: "foto.png",
      canSend: true,
    });

    expect(screen.getByText("Imagem anexada: foto.png")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Trocar imagem" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Remover imagem" }));
    expect(onClearAttachment).toHaveBeenCalled();
  });
});
