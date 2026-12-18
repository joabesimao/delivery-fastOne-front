import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChatInput } from "./ChatInput";

const renderInput = (props: Partial<Parameters<typeof ChatInput>[0]> = {}) => {
  const handlers = {
    onTextChange: vi.fn(),
    onImageSelect: vi.fn(),
    onImageClear: vi.fn(),
    onInvalidImage: vi.fn(),
    onSend: vi.fn(),
  };
  const { container } = render(
    <ChatInput text="" imagePreview={null} {...handlers} {...props} />,
  );
  const fileInput = container.querySelector(
    'input[type="file"]',
  ) as HTMLInputElement;
  return { ...handlers, fileInput };
};

const sendButton = () =>
  screen.getByRole("button", { name: "Enviar" }) as HTMLButtonElement;

describe("ChatInput", () => {
  it("só habilita o envio com texto ou imagem", () => {
    renderInput();
    expect(sendButton().disabled).toBe(true);
  });

  it("envia com Ctrl+Enter quando há texto", () => {
    const { onSend } = renderInput({ text: "oi" });

    fireEvent.keyDown(screen.getByRole("textbox", { name: "Mensagem" }), {
      key: "Enter",
      ctrlKey: true,
    });

    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it("Enter sozinho não envia", () => {
    const { onSend } = renderInput({ text: "oi" });

    fireEvent.keyDown(screen.getByRole("textbox", { name: "Mensagem" }), {
      key: "Enter",
    });

    expect(onSend).not.toHaveBeenCalled();
  });

  it("recusa arquivo que não é imagem", () => {
    const { fileInput, onInvalidImage, onImageSelect } = renderInput();

    fireEvent.change(fileInput, {
      target: {
        files: [new File(["x"], "a.pdf", { type: "application/pdf" })],
      },
    });

    expect(onInvalidImage).toHaveBeenCalledWith(
      "Selecione um arquivo de imagem.",
    );
    expect(onImageSelect).not.toHaveBeenCalled();
  });

  it("aceita imagem válida", () => {
    const { fileInput, onImageSelect } = renderInput();
    const file = new File(["x"], "foto.png", { type: "image/png" });

    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(onImageSelect).toHaveBeenCalledWith(file);
  });

  it("mostra a prévia do anexo e permite remover", () => {
    const { onImageClear } = renderInput({
      imagePreview: "data:image/png;base64,AAA",
      imageName: "foto.png",
    });

    expect(screen.getByAltText("Prévia da imagem anexada")).toBeTruthy();
    expect(sendButton().disabled).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Remover imagem" }));
    expect(onImageClear).toHaveBeenCalled();
  });
});
