import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeChatMessage } from "@/test/chatFixtures";
import ChatWidgetBubble from "./ChatWidgetBubble";

describe("ChatWidgetBubble", () => {
  it("mostra o remetente nas mensagens dos outros", () => {
    render(<ChatWidgetBubble message={makeChatMessage()} mine={false} />);

    expect(screen.getByText("Maria")).toBeTruthy();
    expect(screen.getByText("olá")).toBeTruthy();
  });

  it("omite o remetente nas próprias mensagens", () => {
    render(<ChatWidgetBubble message={makeChatMessage()} mine />);

    expect(screen.queryByText("Maria")).toBeNull();
    expect(screen.getByText(/Loja Centro/)).toBeTruthy();
  });

  it("descreve a imagem pelo remetente", () => {
    render(
      <ChatWidgetBubble
        message={makeChatMessage({
          text: "",
          imageBase64: "AAA",
          imageMimeType: "image/png",
        })}
        mine={false}
      />,
    );

    expect(screen.getByAltText("Imagem enviada por Maria")).toBeTruthy();
  });
});
