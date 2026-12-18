import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import OfferDeliveryDialog from "./OfferDeliveryDialog";

describe("OfferDeliveryDialog", () => {
  it("pergunta pelo cliente cadastrado e repassa a resposta", () => {
    const onAccept = vi.fn();
    const onDecline = vi.fn();
    render(
      <OfferDeliveryDialog
        clientName="Ana"
        onAccept={onAccept}
        onDecline={onDecline}
      />,
    );
    expect(
      screen.getByRole("dialog", { name: "Realizar entrega?" }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Sim" }));
    fireEvent.click(screen.getByRole("button", { name: "Não" }));
    expect(onAccept).toHaveBeenCalled();
    expect(onDecline).toHaveBeenCalled();
  });

  it("fica fechado sem cliente", () => {
    render(
      <OfferDeliveryDialog
        clientName={null}
        onAccept={vi.fn()}
        onDecline={vi.fn()}
      />,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
