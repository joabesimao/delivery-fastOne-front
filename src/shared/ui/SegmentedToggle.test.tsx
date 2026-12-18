import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SegmentedToggle from "./SegmentedToggle";

const OPTIONS = [
  { value: "today", label: "Hoje" },
  { value: "week", label: "Semana" },
] as const;

const renderToggle = () => {
  const onChange = vi.fn();
  render(
    <SegmentedToggle
      label="Período"
      value="today"
      options={OPTIONS}
      onChange={onChange}
    />,
  );
  return { onChange };
};

describe("SegmentedToggle", () => {
  it("expõe o grupo com o rótulo e marca a opção atual", () => {
    renderToggle();

    expect(screen.getByRole("group", { name: "Período" })).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Hoje" }).getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("avisa a nova opção escolhida", () => {
    const { onChange } = renderToggle();

    fireEvent.click(screen.getByRole("button", { name: "Semana" }));

    expect(onChange).toHaveBeenCalledWith("week");
  });

  it("não avisa ao clicar na opção já escolhida", () => {
    const { onChange } = renderToggle();

    fireEvent.click(screen.getByRole("button", { name: "Hoje" }));

    expect(onChange).not.toHaveBeenCalled();
  });
});
