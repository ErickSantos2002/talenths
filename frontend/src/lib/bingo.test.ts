import { describe, expect, it } from "vitest";
import { bingoCardLabel, bingoColumnRanges, findBingoCard } from "./bingo";

describe("bingoColumnRanges", () => {
  it("divide o monte 99 por dezena", () => {
    expect(bingoColumnRanges(99)[0]).toEqual([1, 9]);
    expect(bingoColumnRanges(99)[1]).toEqual([10, 19]);
    expect(bingoColumnRanges(99)[9]).toEqual([90, 99]);
  });

  it("mantém a divisão por décimos nos outros montes", () => {
    expect(bingoColumnRanges(30)[1]).toEqual([4, 6]);
    expect(bingoColumnRanges(120)[9]).toEqual([109, 120]);
  });
});

describe("bingoCardLabel", () => {
  it("mostra o número da cartela no modo numerado", () => {
    expect(bingoCardLabel({ card_number: 20, user_name: null })).toBe("Cartela 20");
  });

  it("mostra o nome no modo por pessoa", () => {
    expect(bingoCardLabel({ card_number: null, user_name: "Ana" })).toBe("Ana");
    expect(bingoCardLabel({})).toBe("—");
  });
});

describe("findBingoCard", () => {
  const numbered = [{ id: "a", card_number: 2 }, { id: "b", card_number: 22 }];
  const named = [{ id: "x", card_number: null, user_name: "Ana Ribeiro" }, { id: "y", card_number: null, user_name: "Bruno" }];

  it("acha a cartela pelo número exato", () => {
    expect(findBingoCard(numbered, "22")?.id).toBe("b");
    expect(findBingoCard(numbered, " 2 ")?.id).toBe("a");
  });

  it("acha pelo nome no modo por pessoa, sem diferenciar maiúsculas", () => {
    expect(findBingoCard(named, "ana")?.id).toBe("x");
  });

  it("não acha nada com busca vazia ou sem correspondência", () => {
    expect(findBingoCard(numbered, "")).toBeNull();
    expect(findBingoCard(numbered, "7")).toBeNull();
    expect(findBingoCard(named, "zé")).toBeNull();
  });
});
