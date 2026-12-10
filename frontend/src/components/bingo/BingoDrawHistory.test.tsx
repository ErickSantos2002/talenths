import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BingoDrawHistory } from "./BingoDrawHistory";

const draws = [41, 3, 87, 12, 55, 9, 22, 64, 18, 77].map((number, i) => ({ number, draw_order: i + 1 }));

afterEach(cleanup);

describe("BingoDrawHistory", () => {
  it("mostra os últimos sorteados do mais recente para o mais antigo", () => {
    render(<BingoDrawHistory draws={draws} />);
    const recent = screen.getByRole("list", { name: "Últimos sorteados" });
    const items = within(recent).getAllByRole("listitem").map((li) => li.textContent);
    expect(items).toEqual(["77", "18", "64", "22", "9", "55"]);
  });

  it("abre a lista completa na ordem do sorteio", () => {
    render(<BingoDrawHistory draws={draws} />);
    fireEvent.click(screen.getByRole("button", { name: /Ver todos \(10\)/ }));
    const all = screen.getByRole("list", { name: "Todos os sorteados" });
    const items = within(all).getAllByRole("listitem").map((li) => li.textContent);
    expect(items[0]).toBe("1º41");
    expect(items[9]).toBe("10º77");
  });

  it("não mostra nada antes do primeiro sorteio", () => {
    const { container } = render(<BingoDrawHistory draws={[]} />);
    expect(container.innerHTML).toBe("");
  });
});
