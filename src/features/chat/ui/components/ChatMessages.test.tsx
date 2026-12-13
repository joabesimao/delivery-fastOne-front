import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { makeChatMessage } from "@/test/chatFixtures";
import { ChatMessages } from "./ChatMessages";

describe("ChatMessages", () => {
  it("usa o texto vazio recebido", () => {
    render(
      <ChatMessages
        loading={false}
        messages={[]}
        emptyTitle="Nenhuma mensagem encontrada"
      />,
    );

    expect(screen.getByText("Nenhuma mensagem encontrada")).toBeTruthy();
  });

  it("só oferece exclusão nas mensagens próprias", () => {
    const onDelete = vi.fn();
    const mine = makeChatMessage({
      id: 3,
      text: "minha",
      sender: { ...makeChatMessage().sender, id: 1, name: "Eu" },
    });
    render(
      <ChatMessages
        loading={false}
        currentUserId={1}
        onDeleteMessage={onDelete}
        messages={[makeChatMessage({ id: 4, text: "dela" }), mine]}
      />,
    );

    const actions = screen.getAllByRole("button", {
      name: "Ações da mensagem",
    });
    expect(actions).toHaveLength(1);

    fireEvent.click(actions[0]);
    fireEvent.click(screen.getByRole("menuitem", { name: "Excluir mensagem" }));

    expect(onDelete).toHaveBeenCalledWith(mine);
  });
});
