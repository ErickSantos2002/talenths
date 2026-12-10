import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it } from "vitest";
import { BingoMarkWinnerDialog } from "./BingoMarkWinnerDialog";
import type { BingoCard } from "@/types/bingo";

const layout: (number | null)[][] = [
  [1, 10, 20, 30, 40, 50, 60, 70, 80, 90],
  [2, 11, 21, 31, 41, 51, 61, 71, 81, 91],
  [null, null, null, null, null, null, null, null, null, null],
];
const card: BingoCard = {
  id: "c1", user_id: null, code: "AAAA", card_number: 7,
  numbers: layout.flat().filter((n): n is number => n !== null), layout,
};

function renderDialog() {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>
      <BingoMarkWinnerDialog
        gameId="g" open onOpenChange={() => {}} cards={[card]} drawn={new Set(card.numbers)}
        winnerCardIds={new Set()} numberPool={99} numbered onMarked={() => {}}
      />
    </QueryClientProvider>,
  );
}

describe("BingoMarkWinnerDialog", () => {
  afterEach(cleanup);

  it("mostra Confirmar ganhador antes da cartela, para ficar visível com o teclado do celular aberto", () => {
    renderDialog();
    fireEvent.change(screen.getByLabelText("Número da cartela"), { target: { value: "7" } });

    const confirm = screen.getByRole("button", { name: "Confirmar ganhador" });
    const firstCell = screen.getByText("90");
    expect(confirm).toBeEnabled();
    expect(confirm.compareDocumentPosition(firstCell) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
