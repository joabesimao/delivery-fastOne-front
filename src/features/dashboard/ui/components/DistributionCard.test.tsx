import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DistributionCard from "./DistributionCard";

const item = (name: string, value: number) => ({
  key: name,
  label: name,
  value,
  color: "#4361EE",
});

describe("DistributionCard", () => {
  it("agrupa o que passa de seis itens em Outros", () => {
    render(
      <DistributionCard
        title="Por bairro"
        description="Bairros com mais entregas"
        items={[
          item("A", 6),
          item("B", 5),
          item("C", 4),
          item("D", 3),
          item("E", 2),
          item("F", 2),
          item("G", 1),
          item("H", 1),
        ]}
      />,
    );

    const meters = screen.getAllByRole("meter");
    expect(meters).toHaveLength(7);
    expect(meters[6].getAttribute("aria-label")).toBe("Outros (2)");
    expect(meters[6].getAttribute("aria-valuenow")).toBe("8");
    expect(screen.getAllByText("2 entrega(s) · 8%")).toHaveLength(3);
  });

  it("mostra aviso quando não há dados", () => {
    render(<DistributionCard title="Por cidade" description="" items={[]} />);

    expect(screen.getByText("Nenhum dado disponível.")).toBeTruthy();
  });
});
